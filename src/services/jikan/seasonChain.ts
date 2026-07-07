import { getDb } from "../../database/client";
import { getAnimeById, upsertAnime } from "../../database/queries/animeQueries";
import {
  addSeasonGroupMember,
  createSeasonGroup,
  findGroupByAnimeId,
} from "../../database/queries/seasonGroupQueries";
import { getAnimeFull } from "./client";
import type { JikanAnime } from "./types";
import type { WatchStatus } from "../../database/types";

const MAX_CHAIN_HOPS = 50;

/** Checks the local `anime` cache before hitting the network. */
async function fetchFullCached(malId: number): Promise<JikanAnime> {
  const cached = await getAnimeById(malId);
  if (cached?.raw_json) {
    return JSON.parse(cached.raw_json) as JikanAnime;
  }
  const anime = await getAnimeFull(malId);
  await upsertAnime(anime);
  return anime;
}

function findRelationTarget(
  anime: JikanAnime,
  relation: "Prequel" | "Sequel",
): { malId: number; relation: string } | null {
  const match = anime.relations?.find((r) => r.relation === relation);
  const entry = match?.entry.find((e) => e.type === "anime");
  return entry ? { malId: entry.mal_id, relation } : null;
}

/**
 * Walks a MAL entry's Prequel/Sequel relations to assemble an ordered season
 * chain (earliest → latest). `visited` is shared across an entire import job
 * so franchises reached from two different source rows are only walked once.
 */
export async function walkSeasonChain(
  startMalId: number,
  visited: Set<number>,
): Promise<{ chain: JikanAnime[]; relations: (string | null)[] } | null> {
  if (visited.has(startMalId)) return null;

  let earliest = await fetchFullCached(startMalId);
  const local = new Set<number>([earliest.mal_id]);

  for (let hops = 0; hops < MAX_CHAIN_HOPS; hops += 1) {
    const prequel = findRelationTarget(earliest, "Prequel");
    if (!prequel || local.has(prequel.malId) || visited.has(prequel.malId)) {
      break;
    }
    earliest = await fetchFullCached(prequel.malId);
    local.add(earliest.mal_id);
  }

  const chain: JikanAnime[] = [earliest];
  const relations: (string | null)[] = [null];
  let node = earliest;

  for (let hops = 0; hops < MAX_CHAIN_HOPS; hops += 1) {
    const sequel = findRelationTarget(node, "Sequel");
    if (!sequel || local.has(sequel.malId) || visited.has(sequel.malId)) {
      break;
    }
    node = await fetchFullCached(sequel.malId);
    local.add(node.mal_id);
    chain.push(node);
    relations.push(sequel.relation);
  }

  for (const malId of local) visited.add(malId);

  return { chain, relations };
}

function pickRepresentative(chain: JikanAnime[]): JikanAnime {
  return chain.find((a) => a.type === "TV") ?? chain[0];
}

/** English title when MAL has one, falling back to the default (often romaji) title. */
function preferredTitle(anime: JikanAnime): string {
  return anime.title_english || anime.title;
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
  chain: JikanAnime[],
  relations: (string | null)[],
  userData: { watchStatus: WatchStatus; userScore: number | null },
): Promise<ResolveSeasonGroupResult> {
  const db = await getDb();

  let existingGroupId: number | null = null;
  for (const anime of chain) {
    existingGroupId = await findGroupByAnimeId(anime.mal_id);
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
        [chain[i].mal_id],
      );
      if (existingMembers[0]?.n) continue;
      const nextOrder = await db.select<{ max_order: number | null }[]>(
        "SELECT MAX(sequence_order) as max_order FROM season_group_members WHERE season_group_id = ?",
        [seasonGroupId],
      );
      await addSeasonGroupMember({
        seasonGroupId,
        animeId: chain[i].mal_id,
        sequenceOrder: (nextOrder[0]?.max_order ?? -1) + 1,
        relationToPrevious: relations[i],
      });
    }
  } else {
    const representative = pickRepresentative(chain);
    seasonGroupId = await createSeasonGroup({
      displayTitle: preferredTitle(representative),
      representativeAnimeId: representative.mal_id,
      watchStatus: userData.watchStatus,
      userScore: userData.userScore,
    });
    for (let i = 0; i < chain.length; i += 1) {
      await addSeasonGroupMember({
        seasonGroupId,
        animeId: chain[i].mal_id,
        sequenceOrder: i,
        relationToPrevious: relations[i],
      });
    }
  }

  return { seasonGroupId, isDuplicate: existingGroupId !== null };
}
