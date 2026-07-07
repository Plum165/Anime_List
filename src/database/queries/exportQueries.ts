import { getDb } from "../client";
import type { WatchStatus } from "../types";

export interface ExportSeasonMember {
  title: string;
  titleEnglish: string | null;
  episodes: number | null;
  sequenceOrder: number;
}

export interface ExportSeasonGroup {
  title: string;
  watchStatus: WatchStatus;
  userScore: number | null;
  notes: string | null;
  tags: string[];
  seasons: ExportSeasonMember[];
}

export interface LibraryExport {
  exportedAt: string;
  appVersion: string;
  seasonGroups: ExportSeasonGroup[];
}

/** Assembles the full library into one JSON-serializable structure for
 * Settings' Export action — a portable data export, distinct from Backup
 * (which copies the raw database file). */
export async function getExportData(): Promise<LibraryExport> {
  const db = await getDb();

  const groups = await db.select<
    {
      id: number;
      display_title: string;
      watch_status: WatchStatus;
      user_score: number | null;
      notes: string | null;
      tags_json: string | null;
    }[]
  >("SELECT id, display_title, watch_status, user_score, notes, tags_json FROM season_groups");

  const seasonGroups: ExportSeasonGroup[] = [];

  for (const group of groups) {
    const members = await db.select<ExportSeasonMember[]>(
      `SELECT a.title AS title, a.title_english AS titleEnglish, a.episodes AS episodes, m.sequence_order AS sequenceOrder
       FROM season_group_members m
       JOIN anime a ON a.anime_id = m.anime_id
       WHERE m.season_group_id = ?
       ORDER BY m.sequence_order ASC`,
      [group.id],
    );

    let tags: string[] = [];
    try {
      tags = group.tags_json ? JSON.parse(group.tags_json) : [];
    } catch {
      tags = [];
    }

    seasonGroups.push({
      title: group.display_title,
      watchStatus: group.watch_status,
      userScore: group.user_score,
      notes: group.notes,
      tags,
      seasons: members,
    });
  }

  return {
    exportedAt: new Date().toISOString(),
    appVersion: "0.1.0",
    seasonGroups,
  };
}
