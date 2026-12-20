// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal : mots-clés, type de rêve, tonalité et tag.
// La recherche est toujours visible ; les trois filtres (Picker avec une option « Tous »)
// se déplient avec le bouton « Filtres », qui indique combien sont actifs.
// Le composant ne lance pas la recherche : il prévient le Journal (onChange)
// qui relance searchDreams avec les nouveaux filtres.

import { Column, Host, Picker, Row, Text as UIText, TextInput, useNativeState } from '@expo/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius } from '@/constants/theme';
import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamType,
  type Tag,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

type Props = {
  value: Filters;
  onChange: (filters: Filters) => void;
  /** Tags proposés dans le filtre : ceux utilisés par au moins un rêve. */
  tags: Tag[];
};

/** Valeur du Picker pour « Tous » (un Picker ne peut pas porter `undefined`). */
const ALL = 'all';

export default function DreamFilters({ value, onChange, tags }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? '');
  const [open, setOpen] = useState(false);

  // Nombre de filtres (hors mots-clés) actuellement appliqués
  const activeCount = [value.type, value.tone, value.tagId].filter(Boolean).length;

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} seedColor={theme.primary} style={{ width: '100%' }}>
        {/* Chaque frappe met à jour les filtres : le Journal relance alors la recherche. */}
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, lieu, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />
      </Host>

      <Pressable
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel="Afficher les filtres"
        style={styles.toggle}>
        <Text style={[styles.toggleText, { color: theme.primary }]}>
          {open ? 'Masquer les filtres' : 'Filtres'}
        </Text>
        {activeCount > 0 && (
          <View style={[styles.count, { backgroundColor: theme.primary }]}>
            <Text style={[styles.countText, { color: theme.onPrimary }]}>{activeCount}</Text>
          </View>
        )}
      </Pressable>

      {open && (
        <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} seedColor={theme.primary} style={{ width: '100%' }}>
          <Column spacing={8} style={{ width: '100%' }}>
            <Row alignment="center" spacing={12}>
              <UIText>Type</UIText>
              <Picker
                selectedValue={value.type ?? ALL}
                onValueChange={(selected: string) =>
                  onChange({ ...value, type: selected === ALL ? undefined : (selected as DreamType) })
                }
                accessibilityLabel="Filtrer par type">
                <Picker.Item label="Tous" value={ALL} />
                {DREAM_TYPES.map((type) => (
                  <Picker.Item key={type} label={DREAM_TYPE_LABELS[type]} value={type} />
                ))}
              </Picker>
            </Row>

            <Row alignment="center" spacing={12}>
              <UIText>Tonalité</UIText>
              <Picker
                selectedValue={value.tone ?? ALL}
                onValueChange={(selected: string) =>
                  onChange({ ...value, tone: selected === ALL ? undefined : (selected as Tone) })
                }
                accessibilityLabel="Filtrer par tonalité">
                <Picker.Item label="Tous" value={ALL} />
                {TONES.map((tone) => (
                  <Picker.Item key={tone} label={TONE_LABELS[tone]} value={tone} />
                ))}
              </Picker>
            </Row>

            <Row alignment="center" spacing={12}>
              <UIText>Tag</UIText>
              <Picker
                selectedValue={value.tagId ?? ALL}
                onValueChange={(selected: string) =>
                  onChange({ ...value, tagId: selected === ALL ? undefined : selected })
                }
                accessibilityLabel="Filtrer par tag">
                <Picker.Item label="Tous" value={ALL} />
                {tags.map((tag) => (
                  <Picker.Item key={tag.id} label={`#${tag.label}`} value={tag.id} />
                ))}
              </Picker>
            </Row>
          </Column>
        </Host>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  toggleText: { fontSize: 15, fontWeight: '600' },
  count: { minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 12, fontWeight: '700' },
});
