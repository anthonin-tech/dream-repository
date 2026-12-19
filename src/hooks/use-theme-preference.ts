// src/hooks/use-theme-preference.ts
// Préférence d'apparence choisie par l'utilisateur : suivre le téléphone, clair ou sombre.
// - Elle est enregistrée dans kv-store (SQLite) : elle survit à la fermeture de l'application.
// - Appearance.setColorScheme impose le mode à toute l'application : useColorScheme(),
//   la navigation et les composants natifs suivent donc ce choix sans autre réglage.
// - Le choix enregistré est appliqué dès l'import de ce fichier, avant le premier affichage.

import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

export type ThemePreference = 'system' | 'light' | 'dark';

const KEY = 'theme-preference';

function readStored(): ThemePreference {
  try {
    const stored = Storage.getItemSync(KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system'; // stockage indisponible : on suit le téléphone
  }
}

function apply(preference: ThemePreference) {
  try {
    // 'unspecified' = revenir au mode du téléphone
    Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
  } catch (error) {
    console.error(error);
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
  return useSyncExternalStore(subscribe, () => current, () => 'system' as ThemePreference);
}
