// src/hooks/use-color-scheme.ts
// Mode d'affichage actif ('light' ou 'dark') : c'est le choix de l'utilisateur
// (voir use-theme-preference.ts). On ne lit pas useColorScheme() de React Native :
// sur le web, il ne peut pas être forcé, alors que notre préférence marche partout.

import { useThemePreference } from '@/hooks/use-theme-preference';

export function useColorScheme(): 'light' | 'dark' {
  return useThemePreference();
}
