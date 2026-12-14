// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves, avec recherche par mots-clés
// et filtres (type, tonalité, tag) fournis par DreamFilters.

import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import { type DreamFilters as Filters, listTags, searchDreams } from '@/data/dream-repository';
import type { Dream, Tag } from '@/types/dream';

export default function JournalScreen() {
  const db = useSQLiteContext();

  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setDreams(await searchDreams(db, filters));
      const usedTags = await listTags(db);
      setTags(usedTags);
      // Le tag filtré n'est plus utilisé (rêve supprimé ou modifié) : on retire ce filtre.
      if (filters.tagId && !usedTags.some((tag) => tag.id === filters.tagId)) {
        setFilters((current) => ({ ...current, tagId: undefined }));
      }
    } catch (error) {
      console.error(error);
    }
  }, [db, filters]);

  // useFocusEffect : recharge la liste à chaque retour sur l'onglet (après l'ajout
  // d'un rêve, par exemple) et dès qu'un filtre change, car `load` dépend de `filters`.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <DreamFilters value={filters} onChange={setFilters} tags={tags} />
      <DreamList
        dreams={dreams}
        onPressDream={(dream) => router.push({ pathname: '/dream/[id]', params: { id: dream.id } })}
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await load();
          setRefreshing(false);
        }}
      />
    </Screen>
  );
}
