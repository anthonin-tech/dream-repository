// src/app/(tabs)/stats.tsx
// Onglet « Statistiques » : répartition des rêves par type et par tonalité,
// tags les plus fréquents et fréquence des rêves lucides par mois.

import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import BarChart from '@/components/BarChart';
import { Screen } from '@/components/Screen';
import { getStats, type Stats } from '@/data/stats-repository';
import { useTheme } from '@/hooks/use-theme';
import { DREAM_TYPE_LABELS, TONE_LABELS } from '@/types/dream';

/** « 2026-12 » → « déc. 2026 » */
function formatMonth(month: string): string {
  return new Date(`${month}-01T12:00:00`).toLocaleDateString('fr-FR', {
    month: 'short',
    year: 'numeric',
  });
}

export default function StatsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [stats, setStats] = useState<Stats | null>(null);

  // Recalcule les statistiques à chaque retour sur l'onglet (un rêve a pu être ajouté).
  useFocusEffect(
    useCallback(() => {
      getStats(db)
        .then(setStats)
        .catch((error) => console.error(error));
    }, [db]),
  );

  if (!stats) return <Screen><Text style={{ color: theme.textSecondary, padding: 16 }}>Chargement…</Text></Screen>;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.total, { color: theme.text }]}>
          {stats.total === 0
            ? 'Aucun rêve enregistré.'
            : `${stats.total} rêve${stats.total > 1 ? 's' : ''} enregistré${stats.total > 1 ? 's' : ''}`}
        </Text>

        <BarChart
          title="Par type"
          bars={stats.byType.map((row) => ({ label: DREAM_TYPE_LABELS[row.key], value: row.count }))}
        />
        <BarChart
          title="Par tonalité"
          bars={stats.byTone.map((row) => ({ label: TONE_LABELS[row.key], value: row.count }))}
        />
        <BarChart
          title="Tags les plus fréquents"
          bars={stats.topTags.map((row) => ({ label: `#${row.key}`, value: row.count }))}
        />
        <BarChart
          title="Rêves lucides par mois"
          max={Math.max(1, ...stats.lucidByMonth.map((row) => row.total))}
          bars={stats.lucidByMonth.map((row) => ({
            label: formatMonth(row.month),
            value: row.lucid,
            display: `${row.lucid}/${row.total}`,
          }))}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  total: { fontSize: 20, fontWeight: '600' },
});
