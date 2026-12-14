// src/components/Section.tsx
// Carte avec un titre : regroupe des champs liés (formulaire, statistiques).

import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  /** Phrase d'aide sous le titre. */
  hint?: string;
  children: ReactNode;
};

export function Section({ title, hint, children }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {hint ? <Text style={[styles.hint, { color: theme.textSecondary }]}>{hint}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, gap: 12 },
  header: { gap: 2 },
  title: { fontSize: 17, fontWeight: '600' },
  hint: { fontSize: 13 },
});
