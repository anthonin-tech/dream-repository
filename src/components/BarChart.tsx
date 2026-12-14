// src/components/BarChart.tsx
// Graphique en barres horizontales, construit avec de simples <View> :
// la largeur de chaque barre est proportionnelle à sa valeur.

import { StyleSheet, Text, View } from 'react-native';

import { Section } from '@/components/Section';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Bar = {
  label: string;
  value: number;
  /** Texte affiché à droite de la barre ; par défaut, la valeur. */
  display?: string;
  /** Couleur de la barre ; par défaut, la couleur d'accent. */
  color?: string;
};

type Props = {
  title: string;
  hint?: string;
  bars: Bar[];
  /** Valeur qui correspond à une barre pleine ; par défaut, la plus grande valeur. */
  max?: number;
};

export default function BarChart({ title, hint, bars, max }: Props) {
  const theme = useTheme();
  const top = max ?? Math.max(1, ...bars.map((bar) => bar.value));

  return (
    <Section title={title} hint={hint}>
      {bars.length === 0 ? (
        <Text style={{ color: theme.textSecondary }}>Pas encore de données.</Text>
      ) : (
        bars.map((bar) => (
          <View
            key={bar.label}
            accessible
            accessibilityLabel={`${bar.label} : ${bar.display ?? bar.value}`}
            style={styles.row}>
            <Text style={[styles.label, { color: theme.text }]} numberOfLines={1}>
              {bar.label}
            </Text>
            <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
              <View
                style={[
                  styles.fill,
                  {
                    backgroundColor: bar.color ?? theme.primary,
                    // Une barre non vide reste visible même quand elle est très courte
                    width: `${Math.max(bar.value > 0 ? 4 : 0, (bar.value / top) * 100)}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.value, { color: theme.textSecondary }]}>
              {bar.display ?? bar.value}
            </Text>
          </View>
        ))
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { width: 92, fontSize: 14 },
  track: { flex: 1, height: 12, borderRadius: Radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radius.pill },
  value: { width: 44, fontSize: 14, textAlign: 'right' },
});
