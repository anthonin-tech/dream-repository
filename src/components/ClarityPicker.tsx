// src/components/ClarityPicker.tsx
// Sélecteur de clarté (1 à 5) : une piste avec une étoile comme curseur.
// On touche un point de la piste ou on fait glisser l'étoile ; la piste se remplit
// jusqu'à elle.

import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  value: number; // 1 (flou) à 5 (très net)
  onChange: (value: number) => void;
};

const MIN = 1;
const MAX = 5;
const STAR = 28; // taille de l'étoile
const PAD = STAR / 2; // l'étoile reste entièrement dans la piste

export function ClarityPicker({ value, onChange }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  // Position horizontale (en px) du centre de l'étoile, animée
  const [position] = useState(() => new Animated.Value(0));

  // L'étoile glisse vers sa nouvelle position quand la valeur ou la largeur change.
  useEffect(() => {
    if (width === 0) return;
    const x = PAD + ((value - MIN) / (MAX - MIN)) * Math.max(0, width - 2 * PAD);
    Animated.spring(position, { toValue: x, friction: 8, tension: 90, useNativeDriver: false }).start();
  }, [value, width, position]);

  /** Convertit l'endroit touché en clarté, puis prévient le formulaire. */
  const select = (x: number) => {
    const ratio = (x - PAD) / Math.max(1, width - 2 * PAD);
    const next = Math.min(MAX, Math.max(MIN, Math.round(MIN + ratio * (MAX - MIN))));
    if (next !== value) onChange(next);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{`Clarté : ${value} / ${MAX}`}</Text>

      {/* Zone tactile : toucher ou glisser règle la clarté (les enfants ignorent les touchers). */}
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Clarté du rêve"
        accessibilityValue={{ min: MIN, max: MAX, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'increment') onChange(Math.min(MAX, value + 1));
          if (event.nativeEvent.actionName === 'decrement') onChange(Math.max(MIN, value - 1));
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(event) => select(event.nativeEvent.locationX)}
        onResponderMove={(event) => select(event.nativeEvent.locationX)}
        style={styles.touchArea}>
        <View pointerEvents="none" style={styles.sky}>
          {/* Piste, puis partie remplie jusqu'à l'étoile */}
          <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]} />
          <Animated.View style={[styles.fill, { backgroundColor: theme.primary, width: position }]} />

          {/* Curseur en forme d'étoile (★ est un caractère de texte, pas un emoji) */}
          <Animated.View style={[styles.star, { left: Animated.subtract(position, STAR / 2) }]}>
            {/* Mode sombre : étoile blanche avec un halo violet. Mode clair : étoile violette. */}
            <Text
              style={[
                styles.starGlyph,
                theme.scheme === 'dark'
                  ? { color: '#FFFFFF', textShadowColor: theme.primary, textShadowRadius: 4 }
                  : { color: theme.primary },
              ]}>
              ★
            </Text>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  label: { fontSize: 15 },
  touchArea: { height: 40, justifyContent: 'center' },
  sky: { height: 40, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2 },
  fill: { position: 'absolute', left: 0, height: 4, borderRadius: 2 },
  star: {
    position: 'absolute',
    top: 0,
    width: STAR,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starGlyph: { fontSize: STAR, lineHeight: STAR + 4, includeFontPadding: false },
});
