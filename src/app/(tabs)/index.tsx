// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » : le formulaire de saisie.

import { router } from 'expo-router';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { TAB_BAR_CLEARANCE } from '@/constants/theme';
import { createDream } from '@/data/dream-repository';
import { useSQLiteContext } from 'expo-sqlite';

export default function NewDreamScreen() {
  const db = useSQLiteContext()
  return (
    <Screen title="Nouveau rêve" subtitle="Note-le avant qu’il ne s’efface">
      <DreamForm
        bottomSpace={TAB_BAR_CLEARANCE}
        onSubmit={async (input) => {
          await createDream(db, input);
          router.navigate('/journal'); // affiche le journal après l'enregistrement
        }}
      />
    </Screen>
  );
}