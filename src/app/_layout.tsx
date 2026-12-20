// src/app/_layout.tsx
// Layout racine : ouvre la base SQLite puis affiche la pile de navigation.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

import { DATABASE_NAME, migrateDatabase } from '@/data/database';
import '@/hooks/use-theme-preference'; // applique le thème choisi dès le démarrage
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = useTheme();

  // Thème de navigation (en-têtes, fonds) aux couleurs de l'application
  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    // SQLiteProvider ouvre la base et exécute les migrations avant d'afficher l'app.
    // Chaque écran récupère ensuite la base avec useSQLiteContext().
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={navigationTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* headerBackTitle : texte du bouton de retour (sinon iOS affiche « (tabs) ») */}
          <Stack.Screen
            name="dream/[id]"
            options={{ title: 'Modifier le rêve', headerBackTitle: 'Retour' }}
          />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}