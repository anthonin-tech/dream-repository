// src/components/Logo.tsx
// Logo de l'application : un croissant de lune blanc sur une tuile violette,
// dessiné avec de simples <View> (le « bord » du croissant est un disque de la
// couleur de la tuile posé sur un disque blanc).

import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function Logo({ size = 36 }: { size?: number }) {
  const theme = useTheme();
  const moon = size * 0.52;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Logo Journal de rêves"
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: theme.primary },
      ]}>
      <View style={{ width: moon, height: moon }}>
        <View
          style={{
            width: moon,
            height: moon,
            borderRadius: moon / 2,
            backgroundColor: theme.onPrimary,
          }}
        />
        {/* Disque qui « mord » le premier et forme le croissant */}
        <View
          style={{
            position: 'absolute',
            top: -moon * 0.12,
            left: moon * 0.32,
            width: moon * 0.85,
            height: moon * 0.85,
            borderRadius: moon,
            backgroundColor: theme.primary,
          }}
        />
      </View>
      {/* Petite étoile à côté de la lune */}
      <View
        style={{
          position: 'absolute',
          top: size * 0.2,
          right: size * 0.2,
          width: size * 0.1,
          height: size * 0.1,
          borderRadius: size,
          backgroundColor: theme.onPrimary,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
