// src/components/Screen.tsx
// Conteneur commun aux écrans des onglets : zone sûre, fond du thème et
// grand titre facultatif.
// - Sur mobile : respecte la zone sûre (encoche, barre d'état).
// - Sur le web : la barre d'onglets flotte en haut de la page, on laisse donc de la place.

import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Logo } from '@/components/Logo';
import { StarField } from '@/components/StarField';
import { ThemeSettings } from '@/components/ThemeSettings';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  children: ReactNode;
  /** Grand titre affiché en haut de l'écran. */
  title?: string;
  /** Phrase d'aide sous le titre. */
  subtitle?: string;
};

export function Screen({ children, title, subtitle }: Props) {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: Platform.OS === 'web' ? 72 : 0,
      }}>
      <StarField />
      {title ? (
        <View style={styles.header}>
          {/* Barre du haut : logo et nom de l'app à gauche, réglage de l'apparence à droite */}
          <View style={styles.topBar}>
            <View style={styles.brand}>
              <Logo />
              <Text style={[styles.brandName, { color: theme.text }]}>Journal de rêves</Text>
            </View>
            <ThemeSettings />
          </View>

          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
          ) : null}
        </View>
      ) : null}
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4, gap: 2 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { fontSize: 16, fontWeight: '600' },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { fontSize: 15 },
});
