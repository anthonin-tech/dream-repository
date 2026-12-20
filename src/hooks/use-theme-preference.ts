// src/hooks/use-theme-preference.ts
// Préférence d'apparence choisie par l'utilisateur : clair ou sombre.
// Tant qu'aucun choix n'est enregistré, on part du mode actuel du téléphone.
// - Elle est enregistrée dans kv-store (SQLite) : elle survit à la fermeture de l'application.
// - Appearance.setColorScheme impose le mode à toute l'application : useColorScheme(),
//   la navigation et les composants natifs suivent donc ce choix sans autre réglage.
// - Le choix enregistré est appliqué dès l'import de ce fichier, avant le premier affichage.

import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

export type ThemePreference = 'light' | 'dark';

const KEY = 'theme-preference';

function readStored(): ThemePreference {
  try {
    const stored = Storage.getItemSync(KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // stockage indisponible : on retombe sur le mode du téléphone
  }
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

function apply(preference: ThemePreference) {
  // Sur le web (react-native-web), Appearance n'a pas de setColorScheme : l'app
  // lit alors directement la préférence (voir use-color-scheme.ts).
  if (typeof Appearance.setColorScheme !== 'function') return;
  try {
    Appearance.setColorScheme(preference);
  } catch (error) {
    console.warn('Impossible d’appliquer le thème au système :', error);
  }
}

let current: ThemePreference = readStored();
const listeners = new Set<() => void>();
apply(current);

export function setThemePreference(preference: ThemePreference) {
  current = preference;
  try {
    Storage.setItemSync(KEY, preference);
  } catch (error) {
    console.error(error);
  }
  apply(preference);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Renvoie la préférence courante ; l'écran se met à jour quand elle change. */
export function useThemePreference() {
  return useSyncExternalStore(subscribe, () => current, () => 'light' as ThemePreference);
}
