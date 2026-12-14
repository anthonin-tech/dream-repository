// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves, avec recherche par mots-clés
// et filtres (type, tonalité, tag).

import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import { type DreamFilters, listTags, searchDreams } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type Dream,
  type DreamType,
  type Tag,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

/** Petit bouton « pastille » ; sélectionné = fond plein. Toucher à nouveau désélectionne. */
function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        { backgroundColor: selected ? theme.text : theme.backgroundElement },
      ]}>
      <Text style={{ color: selected ? theme.background : theme.text, fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export default function JournalScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();

  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Critères de recherche saisis par l'utilisateur
  const [query, setQuery] = useState('');
  const [type, setType] = useState<DreamType | undefined>();
  const [tone, setTone] = useState<Tone | undefined>();
  const [tagId, setTagId] = useState<string | undefined>();

  const load = useCallback(async () => {
    try {
      const filters: DreamFilters = { query, type, tone, tagId };
      setDreams(await searchDreams(db, filters));
      const allTags = await listTags(db);
      setTags(allTags);
      // Si le tag filtré n'est plus utilisé (rêve supprimé), on retire le filtre.
      if (tagId && !allTags.some((tag) => tag.id === tagId)) setTagId(undefined);
    } catch (error) {
      console.error(error);
    }
  }, [db, query, type, tone, tagId]);

  // useFocusEffect : recharge à chaque retour sur l'onglet, et dès qu'un critère change
  // (load est recréée quand query, type, tone ou tagId changent).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const hasFilters = Boolean(query || type || tone || tagId);

  return (
    <Screen>
      <View style={styles.filters}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher (récit, personnages, tags)"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Rechercher un rêve"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={[
            styles.search,
            { color: theme.text, backgroundColor: theme.backgroundElement },
          ]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {DREAM_TYPES.map((value) => (
            <Chip
              key={value}
              label={DREAM_TYPE_LABELS[value]}
              selected={type === value}
              onPress={() => setType(type === value ? undefined : value)}
            />
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {TONES.map((value) => (
            <Chip
              key={value}
              label={TONE_LABELS[value]}
              selected={tone === value}
              onPress={() => setTone(tone === value ? undefined : value)}
            />
          ))}
        </ScrollView>

        {tags.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {tags.map((tag) => (
              <Chip
                key={tag.id}
                label={`#${tag.label}`}
                selected={tagId === tag.id}
                onPress={() => setTagId(tagId === tag.id ? undefined : tag.id)}
              />
            ))}
          </ScrollView>
        )}

        {hasFilters && (
          <Pressable
            onPress={() => {
              setQuery('');
              setType(undefined);
              setTone(undefined);
              setTagId(undefined);
            }}
            accessibilityRole="button">
            <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Effacer les filtres</Text>
          </Pressable>
        )}
      </View>

      <DreamList
        dreams={dreams}
        onPressDream={(dream) => router.push(`/dream/${dream.id}`)}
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

const styles = StyleSheet.create({
  filters: { paddingHorizontal: 16, paddingTop: 8, gap: 8 },
  search: { fontSize: 16, padding: 12, borderRadius: 12 },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
});
