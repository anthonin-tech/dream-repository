// src/components/DreamList.tsx
// Liste des rêves sous forme de cartes, avec FlatList (le composant de liste de
// React Native : il n'affiche que les lignes visibles et gère le « tirer pour rafraîchir »).
// Chaque carte montre le type (pastille colorée), la date, le récit, le lieu,
// les tags et la clarté du rêve.

import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, ToneColors, TypeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/text';
import { DREAM_TYPE_LABELS, type Dream, TONE_LABELS } from '@/types/dream';

type Props = {
  dreams: Dream[];
  /** Optionnel : action au toucher d'un rêve (ex. ouvrir l'écran de modification). */
  onPressDream?: (dream: Dream) => void;
  /** Optionnel : « tirer pour rafraîchir ». */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Message affiché quand la liste est vide (ex. « Aucun résultat »). */
  emptyTitle?: string;
  emptyHint?: string;
  /** Espace sous la dernière carte (barre d'onglets). */
  bottomSpace?: number;
};

/** Cinq points dont `value` sont remplis : la clarté du rêve, de 1 à 5. */
function ClarityDots({ value }: { value: number }) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Clarté ${value} sur 5`}
      style={styles.dots}>
      {[1, 2, 3, 4, 5].map((n) => (
        <View
          key={n}
          style={[
            styles.dot,
            { backgroundColor: n <= value ? theme.primary : theme.backgroundSelected },
          ]}
        />
      ))}
    </View>
  );
}

function DreamCard({ dream, onPress }: { dream: Dream; onPress?: () => void }) {
  const theme = useTheme();
  const typeColor = TypeColors[dream.type];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Rêve du ${formatDate(dream.dreamDate)}, ${DREAM_TYPE_LABELS[dream.type]}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}>
      {/* Ligne du haut : pastille de type, tonalité, date */}
      <View style={styles.topRow}>
        <View style={[styles.badge, { backgroundColor: `${typeColor}22` }]}>
          <Text style={[styles.badgeText, { color: typeColor }]}>
            {DREAM_TYPE_LABELS[dream.type]}
          </Text>
        </View>
        <View style={styles.toneRow}>
          <View style={[styles.toneDot, { backgroundColor: ToneColors[dream.tone] }]} />
          <Text style={[styles.meta, { color: theme.textSecondary }]}>{TONE_LABELS[dream.tone]}</Text>
        </View>
        <Text style={[styles.meta, styles.date, { color: theme.textSecondary }]}>
          {formatDate(dream.dreamDate)}
        </Text>
      </View>

      <Text style={[styles.text, { color: theme.text }]} numberOfLines={3}>
        {dream.text}
      </Text>

      {dream.location ? (
        <Text style={[styles.meta, { color: theme.textSecondary }]} numberOfLines={1}>
          Lieu : {dream.location}
        </Text>
      ) : null}

      {/* Ligne du bas : tags et clarté */}
      <View style={styles.bottomRow}>
        <View style={styles.tags}>
          {dream.tags.map((tag) => (
            <View key={tag.id} style={[styles.tag, { backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.tagText, { color: theme.textSecondary }]}>#{tag.label}</Text>
            </View>
          ))}
        </View>
        <ClarityDots value={dream.clarity} />
      </View>
    </Pressable>
  );
}

export default function DreamList({
  dreams,
  onPressDream,
  refreshing = false,
  onRefresh,
  emptyTitle = 'Aucun rêve pour le moment',
  emptyHint = 'Note ton premier rêve dans l’onglet « Nouveau rêve ».',
  bottomSpace = 32,
}: Props) {
  const theme = useTheme();

  return (
    <FlatList
      data={dreams}
      keyExtractor={(dream) => dream.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>{emptyTitle}</Text>
          <Text style={[styles.emptyHint, { color: theme.textSecondary }]}>{emptyHint}</Text>
        </View>
      }
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => (
        <DreamCard dream={item} onPress={onPressDream ? () => onPressDream(item) : undefined} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  separator: { height: 12 },
  card: { padding: 16, borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill },
  badgeText: { fontSize: 12, fontWeight: '700' },
  toneRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toneDot: { width: 8, height: 8, borderRadius: 4 },
  meta: { fontSize: 13 },
  date: { marginLeft: 'auto' },
  text: { fontSize: 16, lineHeight: 22 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.pill },
  tagText: { fontSize: 12 },
  dots: { flexDirection: 'row', gap: 3 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  empty: { alignItems: 'center', paddingTop: 64, paddingHorizontal: 24, gap: 6 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyHint: { fontSize: 14, textAlign: 'center' },
});
