import { getDb } from "../../database/client";
import { getAnimeById, upsertAnime } from "../../database/queries/animeQueries";
import {
  addSeasonGroupMember,
  createSeasonGroup,
  findGroupByAnimeId,
} from "../../database/queries/seasonGroupQueries";
import { metadataService } from "../metadata/MetadataService";
import { mapJikanAnime } from "../metadata/mappers/jikanMapper";
import type { AnimeMetadata } from "../metadata/types/AnimeMetadata";
import type { JikanAnime } from "./types";
import type { WatchStatus } from "../../database/types";

const MAX_CHAIN_HOPS = 50;

/** Checks the local `anime` cache before hitting the network. */
async function fetchFullCached(malId: number): Promise<AnimeMetadata> {
  const cached = await getAnimeById(malId);
  if (cached?.raw_json) {
    const parsed = JSON.parse(cached.raw_json) as AnimeMetadata | JikanAnime;
    const anime = "malId" in parsed ? parsed : mapJikanAnime(parsed);
    if (anime.relations && anime.relations.length > 0) {
      return anime;
    }
  }

  const anime = await metadataService.getAnimeByMalId(malId);
  await upsertAnime(anime);
  return anime;
}

function findRelationTarget(
  anime: AnimeMetadata,
  relation: "Prequel" | "Sequel",
): { malId: number; relation: string } | null {
  const match = anime.relations?.find((r) => r.relation === relation);
  const entry = match?.entry.find((e) => e.type === "anime");
  return entry ? { malId: entry.malId, relation } : null;
}

/**
 * Walks a MAL entry's Prequel/Sequel relations to assemble an ordered season
 * chain (earliest → latest). `visited` is shared across an entire import job
 * so franchises reached from two different source rows are only walked once.
 */
export async function walkSeasonChain(
  startMalId: number,
  visited: Set<number>,
): Promise<{ chain: AnimeMetadata[]; relations: (string | null)[] } | null> {
  if (visited.has(startMalId)) return null;

  let earliest = await fetchFullCached(startMalId);
  const local = new Set<number>([earliest.malId]);

  for (let hops = 0; hops < MAX_CHAIN_HOPS; hops += 1) {
    const prequel = findRelationTarget(earliest, "Prequel");
    if (!prequel || local.has(prequel.malId) || visited.has(prequel.malId)) {
      break;
    }
    earliest = await fetchFullCached(prequel.malId);
    local.add(earliest.malId);
  }

  const chain: AnimeMetadata[] = [earliest];
  const relations: (string | null)[] = [null];
  let node = earliest;

  for (let hops = 0; hops < MAX_CHAIN_HOPS; hops += 1) {
    const sequel = findRelationTarget(node, "Sequel");
    if (!sequel || local.has(sequel.malId) || visited.has(sequel.malId)) {
      break;
    }
    node = await fetchFullCached(sequel.malId);
    local.add(node.malId);
    chain.push(node);
    relations.push(sequel.relation);
  }

  for (const malId of local) visited.add(malId);

  return { chain, relations };
}

function pickRepresentative(chain: AnimeMetadata[]): AnimeMetadata {
  return chain.find((a) => a.type === "TV") ?? chain[0];
}

export async function resolveSingleAnimeSeasonGroup(
  anime: AnimeMetadata,
  userData: { watchStatus: WatchStatus; userScore: number | null },
): Promise<ResolveSeasonGroupResult> {
  const existingGroupId = await findGroupByAnimeId(anime.malId);
  await upsertAnime(anime);

  if (existingGroupId) {
    return { seasonGroupId: existingGroupId, isDuplicate: true };
  }

  const seasonGroupId = await createSeasonGroup({
    displayTitle: preferredTitle(anime),
    representativeAnimeId: anime.malId,
    watchStatus: userData.watchStatus,
    userScore: userData.userScore,
  });
  await addSeasonGroupMember({
    seasonGroupId,
    animeId: anime.malId,
    sequenceOrder: 0,
    relationToPrevious: null,
  });

  return { seasonGroupId, isDuplicate: false };
}

/** English title when MAL has one, falling back to the default (often romaji) title. */
function preferredTitle(anime: AnimeMetadata): string {
  return anime.titleEnglish || anime.title;
}

export interface ResolveSeasonGroupResult {
  seasonGroupId: number;
  isDuplicate: boolean;
}

/**
 * Resolves a walked chain into a season_groups row: attaches to an existing
 * group if any chain member already belongs to one (first-writer-wins on the
 * user's watched/score data), otherwise creates a new group.
 *
 * Deliberately NOT wrapped in a manual BEGIN/COMMIT: tauri-plugin-sql's
 * execute()/select() each independently acquire-and-release a connection
 * from an internal pool with no session affinity across calls, so a manual
 * multi-statement transaction here would risk BEGIN and COMMIT landing on
 * different physical connections — leaving the BEGIN connection's write lock
 * open forever. Each write below autocommits individually instead; the
 * unique constraint on season_group_members.anime_id plus the caller's
 * per-row retry tracking already make re-running this function safe if a
 * previous attempt partially completed.
 */
export async function resolveSeasonGroup(
  chain: AnimeMetadata[],
  relations: (string | null)[],
  userData: { watchStatus: WatchStatus; userScore: number | null },
): Promise<ResolveSeasonGroupResult> {
  const db = await getDb();

  let existingGroupId: number | null = null;
  for (const anime of chain) {
    existingGroupId = await findGroupByAnimeId(anime.malId);
    if (existingGroupId) break;
  }

  let seasonGroupId: number;

  for (const anime of chain) {
    await upsertAnime(anime);
  }

  if (existingGroupId) {
    seasonGroupId = existingGroupId;
    for (let i = 0; i < chain.length; i += 1) {
      const existingMembers = await db.select<{ n: number }[]>(
        "SELECT COUNT(*) as n FROM season_group_members WHERE anime_id = ?",
        [chain[i].malId],
      );
      if (existingMembers[0]?.n) continue;
      const nextOrder = await db.select<{ max_order: number | null }[]>(
        "SELECT MAX(sequence_order) as max_order FROM season_group_members WHERE season_group_id = ?",
        [seasonGroupId],
      );
      await addSeasonGroupMember({
        seasonGroupId,
        animeId: chain[i].malId,
        sequenceOrder: (nextOrder[0]?.max_order ?? -1) + 1,
        relationToPrevious: relations[i],
      });
    }
  } else {
    const representative = pickRepresentative(chain);
    seasonGroupId = await createSeasonGroup({
      displayTitle: preferredTitle(representative),
      representativeAnimeId: representative.malId,
      watchStatus: userData.watchStatus,
      userScore: userData.userScore,
    });
    for (let i = 0; i < chain.length; i += 1) {
      await addSeasonGroupMember({
        seasonGroupId,
        animeId: chain[i].malId,
        sequenceOrder: i,
        relationToPrevious: relations[i],
      });
    }
  }

  return { seasonGroupId, isDuplicate: existingGroupId !== null };
}
