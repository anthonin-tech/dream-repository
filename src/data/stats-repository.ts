// src/data/stats-repository.ts
// Requêtes de statistiques (GROUP BY / COUNT) sur les rêves.
// Comme le reste de l'accès aux données, le SQL reste ici : les écrans appellent
// seulement getStats().

import type { SQLiteDatabase } from 'expo-sqlite';

import type { DreamType, Tone } from '@/types/dream';

/** Un groupe et le nombre de rêves qu'il contient. */
export type CountBy<K extends string = string> = { key: K; count: number };

/** Fréquence des rêves lucides pour un mois donné. */
export type LucidMonth = {
  month: string; // « 2026-12 »
  lucid: number; // rêves lucides du mois
  total: number; // tous les rêves du mois
};

export type Stats = {
  total: number;
  byType: CountBy<DreamType>[];
  byTone: CountBy<Tone>[];
  topTags: CountBy[]; // `key` = libellé du tag
  lucidByMonth: LucidMonth[]; // du plus ancien au plus récent
};

/** Nombre de rêves par valeur d'une colonne. Le nom de colonne est fixé ici, jamais saisi. */
async function countByColumn<K extends string>(
  db: SQLiteDatabase,
  column: 'type' | 'tone',
): Promise<CountBy<K>[]> {
  return db.getAllAsync<CountBy<K>>(
    `SELECT ${column} AS key, COUNT(*) AS count
     FROM dreams
     GROUP BY ${column}
     ORDER BY count DESC`,
  );
}

/** Les tags les plus utilisés (table de liaison regroupée par tag). */
async function topTags(db: SQLiteDatabase, limit: number): Promise<CountBy[]> {
  return db.getAllAsync<CountBy>(
    `SELECT t.label AS key, COUNT(*) AS count
     FROM dream_tags dt
     JOIN tags t ON t.id = dt.tag_id
     GROUP BY t.id
     ORDER BY count DESC, t.label
     LIMIT ?`,
    limit,
  );
}

/**
 * Pour chacun des derniers mois : combien de rêves lucides sur combien de rêves.
 * strftime('%Y-%m', …) extrait « année-mois » de la date ISO.
 * SUM(type = 'lucide') additionne les lignes où la condition est vraie (1) ou fausse (0).
 */
async function lucidByMonth(db: SQLiteDatabase, months: number): Promise<LucidMonth[]> {
  const rows = await db.getAllAsync<LucidMonth>(
    `SELECT strftime('%Y-%m', dream_date) AS month,
            SUM(type = 'lucide') AS lucid,
            COUNT(*) AS total
     FROM dreams
     GROUP BY month
     ORDER BY month DESC
     LIMIT ?`,
    months,
  );
  return rows.reverse(); // on affiche du plus ancien au plus récent
}

export async function getStats(db: SQLiteDatabase): Promise<Stats> {
  const totalRow = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM dreams');
  return {
    total: totalRow?.count ?? 0,
    byType: await countByColumn<DreamType>(db, 'type'),
    byTone: await countByColumn<Tone>(db, 'tone'),
    topTags: await topTags(db, 5),
    lucidByMonth: await lucidByMonth(db, 6),
  };
}
