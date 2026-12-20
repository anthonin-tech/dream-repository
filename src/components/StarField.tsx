// src/components/StarField.tsx
// Fond étoilé : de petits points répartis sur tout l'écran, dont certains scintillent.
// Les positions sont tirées une seule fois, avec un générateur pseudo-aléatoire à
// graine fixe : le ciel est toujours le même d'un affichage à l'autre.
// Le composant se place derrière le contenu et ne reçoit aucun toucher.

import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Star = {
  left: number; // position horizontale, en %
  top: number; // position verticale, en %
  size: number; // diamètre, en px
  opacity: number; // luminosité de base
  twinkle: 0 | 1 | 2; // 0 = fixe, 1 et 2 = scintille à deux rythmes différents
};

/** Générateur pseudo-aléatoire (mulberry32) : même graine, mêmes étoiles. */
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS: Star[] = (() => {
  const random = seededRandom(2026);
  return Array.from({ length: 55 }, () => ({
    left: random() * 100,
    top: random() * 100,
    size: 1 + random() * 2.2,
    opacity: 0.25 + random() * 0.5,
    twinkle: (random() < 0.3 ? (random() < 0.5 ? 1 : 2) : 0) as 0 | 1 | 2,
  }));
})();

/** Valeur animée qui va et vient entre 0 et 1, en boucle. */
function useLoop(duration: number) {
  const [value] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(value, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [value, duration]);

  return value;
}

export function StarField() {
  const theme = useTheme();
  const slow = useLoop(2600);
  const fast = useLoop(1700);

  // Mode sombre : étoiles blanches. Mode clair : étoiles violettes, un peu plus
  // grosses pour bien se voir sur le fond clair.
  const color = theme.scheme === 'dark' ? '#FFFFFF' : theme.primary;
  const sizeScale = theme.scheme === 'dark' ? 1 : 1.5;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {STARS.map((star, index) => {
        const base = star.opacity;
        const animated = star.twinkle === 0 ? null : star.twinkle === 1 ? slow : fast;

        return (
          <Animated.View
            key={index}
            style={{
              position: 'absolute',
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size * sizeScale,
              height: star.size * sizeScale,
              borderRadius: (star.size * sizeScale) / 2,
              backgroundColor: color,
              opacity: animated
                ? animated.interpolate({ inputRange: [0, 1], outputRange: [base, base * 0.25] })
                : base,
            }}
          />
        );
      })}
    </View>
  );
}
