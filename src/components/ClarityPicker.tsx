// src/components/ClarityPicker.tsx
// Sélecteur de clarté (1 à 5) en forme d'étoile filante : plus l'étoile va loin
// sur la piste, plus le rêve était net. On touche un point de la piste ou on fait
// glisser l'étoile ; elle s'y déplace avec sa traîne lumineuse.

import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  value: number; // 1 (flou) à 5 (très net)
  onChange: (value: number) => void;
};

const MIN = 1;
const MAX = 5;
const LABELS = ['Très flou', 'Flou', 'Moyen', 'Net', 'Très net'];

const HEAD = 14; // diamètre de l'étoile
const GLOW = 30; // diamètre de son halo
const PAD = 20; // marge entre le bord de la piste et le premier / dernier point
const TAIL = 120; // longueur de la traîne
const SEGMENTS = 24; // la traîne est faite de petits segments de plus en plus lumineux

export function ClarityPicker({ value, onChange }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  // Position horizontale (en px) du centre de l'étoile, animée
  const [position] = useState(() => new Animated.Value(0));

  /** Abscisse du point correspondant à une clarté. */
  const xFor = (clarity: number) =>
    PAD + ((clarity - MIN) / (MAX - MIN)) * Math.max(0, width - 2 * PAD);

  // L'étoile glisse vers sa nouvelle position quand la valeur ou la largeur change.
  useEffect(() => {
    if (width === 0) return;
    const x = PAD + ((value - MIN) / (MAX - MIN)) * Math.max(0, width - 2 * PAD);
    Animated.spring(position, { toValue: x, friction: 7, tension: 80, useNativeDriver: false }).start();
  }, [value, width, position]);

  /** Convertit l'endroit touché en clarté, puis prévient le formulaire. */
  const select = (x: number) => {
    const ratio = (x - PAD) / Math.max(1, width - 2 * PAD);
    const next = Math.min(MAX, Math.max(MIN, Math.round(MIN + ratio * (MAX - MIN))));
    if (next !== value) onChange(next);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Clarté</Text>
        <Text style={[styles.value, { color: theme.primary }]}>
          {LABELS[value - MIN]} · {value}/{MAX}
        </Text>
      </View>

      {/* Zone tactile : toucher ou glisser règle la clarté (les enfants ignorent les touchers). */}
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Clarté du rêve"
        accessibilityValue={{ min: MIN, max: MAX, now: value, text: LABELS[value - MIN] }}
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
          {/* Piste et points correspondant aux 5 niveaux */}
          <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]} />
          {width > 0 &&
            [1, 2, 3, 4, 5].map((n) => (
              <View
                key={n}
                style={[
                  styles.stop,
                  {
                    left: xFor(n) - 3,
                    backgroundColor: n <= value ? theme.primary : theme.textSecondary,
                    opacity: n <= value ? 0.5 : 0.35,
                  },
                ]}
              />
            ))}

          {/* Traîne : segments de plus en plus lumineux vers l'étoile, coupée au bord gauche */}
          <View style={styles.clip}>
            <Animated.View
              style={[styles.tail, { left: Animated.subtract(position, TAIL) }]}>
              {Array.from({ length: SEGMENTS }, (_, i) => {
                const strength = (i + 1) / SEGMENTS; // 0 → 1 en se rapprochant de l'étoile
                return (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      height: 1 + strength * 3,
                      backgroundColor: theme.primary,
                      opacity: strength * strength,
                    }}
                  />
                );
              })}
            </Animated.View>
          </View>

          {/* Halo puis étoile */}
          <Animated.View
            style={[
              styles.glow,
              { backgroundColor: `${theme.primary}40`, left: Animated.subtract(position, GLOW / 2) },
            ]}
          />
          <Animated.View
            style={[
              styles.head,
              {
                backgroundColor: '#FFFFFF',
                borderColor: theme.primary,
                left: Animated.subtract(position, HEAD / 2),
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.ends}>
        <Text style={[styles.end, { color: theme.textSecondary }]}>Flou</Text>
        <Text style={[styles.end, { color: theme.textSecondary }]}>Net</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 15 },
  value: { fontSize: 15, fontWeight: '600' },
  touchArea: { height: 44, justifyContent: 'center' },
  sky: { height: 44, justifyContent: 'center' },
  track: { height: 2, borderRadius: 1 },
  stop: { position: 'absolute', top: 19, width: 6, height: 6, borderRadius: 3 },
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden', justifyContent: 'center' },
  tail: { position: 'absolute', width: TAIL, flexDirection: 'row', alignItems: 'center' },
  glow: { position: 'absolute', top: (44 - GLOW) / 2, width: GLOW, height: GLOW, borderRadius: GLOW / 2 },
  head: {
    position: 'absolute',
    top: (44 - HEAD) / 2,
    width: HEAD,
    height: HEAD,
    borderRadius: HEAD / 2,
    borderWidth: 3,
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  end: { fontSize: 12 },
});
