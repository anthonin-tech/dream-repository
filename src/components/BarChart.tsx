// src/components/BarChart.tsx
// Graphique en barres horizontales, construit avec de simples <View> :
// la largeur de chaque barre est proportionnelle à sa valeur.

import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export type Bar = {
  label: string;
  value: number;
  /** Texte affiché à droite de la barre ; par défaut, la valeur. */
  display?: string;
};

type Props = {
  title: string;
  bars: Bar[];
  /** Valeur qui correspond à une barre pleine ; par défaut, la plus grande valeur. */
  max?: number;
};

export default function BarChart({ title, bars, max }: Props) {
  const theme = useTheme();
  const top = max ?? Math.max(1, ...bars.map((bar) => bar.value));

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {bars.length === 0 ? (
        <Text style={{ color: theme.textSecondary }}>Pas encore de données.</Text>
      ) : (
        bars.map((bar) => (
          <View key={bar.label} style={styles.row}>
            <Text style={[styles.label, { color: theme.text }]} numberOfLines={1}>
              {bar.label}
            </Text>
            <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
              <View
                style={[
                  styles.fill,
                  { backgroundColor: theme.text, width: `${(bar.value / top) * 100}%` },
                ]}
              />
            </View>
            <Text style={[styles.value, { color: theme.textSecondary }]}>
              {bar.display ?? bar.value}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 12, gap: 10 },
  title: { fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 90, fontSize: 14 },
  track: { flex: 1, height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6 },
  value: { width: 44, fontSize: 14, textAlign: 'right' },
});
