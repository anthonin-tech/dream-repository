// src/app/(tabs)/stats.tsx
// Onglet « Statistiques » : répartition des rêves par type et par tonalité,
// tags les plus fréquents et fréquence des rêves lucides par mois.

import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import BarChart from '@/components/BarChart';
import { Screen } from '@/components/Screen';
import { Radius, ToneColors, TypeColors } from '@/constants/theme';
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

/** Petite tuile de chiffre clé. */
function Tile({ value, label }: { value: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Text style={[styles.tileValue, { color: theme.primary }]}>{value}</Text>
      <Text style={[styles.tileLabel, { color: theme.textSecondary }]}>{label}</Text>
    </View>
  );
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

  if (!stats) {
    return (
      <Screen title="Statistiques">
        <Text style={[styles.message, { color: theme.textSecondary }]}>Chargement…</Text>
      </Screen>
    );
  }

  if (stats.total === 0) {
    return (
      <Screen title="Statistiques">
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Pas encore de statistiques</Text>
          <Text style={[styles.message, { color: theme.textSecondary }]}>
            Elles apparaîtront dès ton premier rêve.
          </Text>
        </View>
      </Screen>
    );
  }

  // Chiffres clés calculés à partir des groupes déjà chargés
  const lucid = stats.byType.find((row) => row.key === 'lucide')?.count ?? 0;
  const lucidShare = Math.round((lucid / stats.total) * 100);

  return (
    <Screen title="Statistiques" subtitle="Ce que tes rêves racontent">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.tiles}>
          <Tile value={String(stats.total)} label={stats.total > 1 ? 'rêves' : 'rêve'} />
          <Tile value={String(lucid)} label="lucides" />
          <Tile value={`${lucidShare} %`} label="de rêves lucides" />
        </View>

        <BarChart
          title="Par type"
          bars={stats.byType.map((row) => ({
            label: DREAM_TYPE_LABELS[row.key],
            value: row.count,
            color: TypeColors[row.key],
          }))}
        />
        <BarChart
          title="Par tonalité"
          bars={stats.byTone.map((row) => ({
            label: TONE_LABELS[row.key],
            value: row.count,
            color: ToneColors[row.key],
          }))}
        />
        <BarChart
          title="Tags les plus fréquents"
          hint="Les motifs qui reviennent dans tes rêves."
          bars={stats.topTags.map((row) => ({ label: `#${row.key}`, value: row.count }))}
        />
        <BarChart
          title="Rêves lucides par mois"
          hint="Rêves lucides / rêves notés ce mois-là."
          max={Math.max(1, ...stats.lucidByMonth.map((row) => row.total))}
          bars={stats.lucidByMonth.map((row) => ({
            label: formatMonth(row.month),
            value: row.lucid,
            display: `${row.lucid}/${row.total}`,
            color: TypeColors.lucide,
          }))}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: {
    flex: 1,
    padding: 14,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 2,
  },
  tileValue: { fontSize: 26, fontWeight: '700' },
  tileLabel: { fontSize: 12, textAlign: 'center' },
  empty: { alignItems: 'center', paddingTop: 64, paddingHorizontal: 24, gap: 6 },
  emptyIcon: { fontSize: 44 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  message: { fontSize: 14, textAlign: 'center', padding: 16 },
});
