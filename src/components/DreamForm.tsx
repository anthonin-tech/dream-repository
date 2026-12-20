// src/components/DreamForm.tsx
// Formulaire de saisie d'un rêve, construit avec les composants universels d'Expo UI
// (Jetpack Compose sur Android, SwiftUI sur iOS, HTML sur le web).
// Réutilisable : création (valeurs vides) et modification (valeurs initiales).

import {
  Column,
  Host,
  Picker,
  Row,
  Text,
  TextInput,
  useNativeState,
} from '@expo/ui';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text as RNText } from 'react-native';

import { ClarityPicker } from '@/components/ClarityPicker';
import { DateField } from '@/components/DateField';
import { Section } from '@/components/Section';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { splitList } from '@/lib/text';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamInput,
  type DreamType,
  emptyDreamInput,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  /** Espace sous le bouton : à augmenter quand une barre d'onglets recouvre le bas de l'écran. */
  bottomSpace?: number;
  /** Appelé avec les données validées. Le formulaire attend la fin de l'enregistrement. */
  onSubmit: (input: DreamInput) => Promise<void>;
};

export default function DreamForm({
  initialValue = emptyDreamInput(),
  submitLabel = 'Enregistrer',
  bottomSpace = 32,
  onSubmit,
}: Props) {
  const theme = useTheme();

  // Les champs texte d'Expo UI utilisent un « état natif » créé avec useNativeState.
  const text = useNativeState(initialValue.text);
  const characters = useNativeState(initialValue.characters.join(', '));
  const location = useNativeState(initialValue.location);
  const tags = useNativeState(initialValue.tags.join(', '));

  // Les autres champs utilisent un useState classique.
  const [dreamDate, setDreamDate] = useState(initialValue.dreamDate);
  const [type, setType] = useState<DreamType>(initialValue.type);
  const [tone, setTone] = useState<Tone>(initialValue.tone);
  const [clarity, setClarity] = useState(initialValue.clarity);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    const empty = emptyDreamInput();
    text.set(empty.text);
    characters.set('');
    location.set('');
    tags.set('');
    setDreamDate(empty.dreamDate);
    setType(empty.type);
    setTone(empty.tone);
    setClarity(empty.clarity);
  };

  const handleSubmit = async () => {
    const input: DreamInput = {
      text: text.get().trim(),
      dreamDate,
      type,
      tone,
      clarity,
      characters: splitList(characters.get()),
      location: location.get().trim(),
      tags: splitList(tags.get()),
    };

    // Validation simple avant l'enregistrement
    if (!input.text) return setError('Décris ton rêve avant de l’enregistrer.');
    if (input.tags.length < 2) return setError('Ajoute au moins 2 tags, séparés par des virgules.');

    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
      if (!initialValue.text) reset(); // en création, on vide le formulaire
    } catch (e) {
      console.error(e);
      setError('L’enregistrement a échoué. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      // iOS : décale le contenu sous la barre d'en-tête (écran de modification) au lieu de passer dessous
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}
      keyboardShouldPersistTaps="handled">
      {/* 1. Le récit et sa date */}
      <Section title="Ton rêve" hint="Écris-le tant qu’il est frais : lieux, images, sensations.">
        <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} seedColor={theme.primary} style={{ width: '100%' }}>
          <TextInput
            value={text}
            placeholder="Je me trouvais dans…"
            accessibilityLabel="Récit du rêve"
            multiline
            numberOfLines={6}
            style={{ width: '100%' }}
          />
        </Host>
        {/* Le sélecteur de date gère son propre Host (voir DateField.tsx). */}
        <DateField value={dreamDate} onChange={setDreamDate} />
      </Section>

      {/* 2. Le ressenti */}
      <Section title="Ressenti">
        <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} seedColor={theme.primary} style={{ width: '100%' }}>
          <Column spacing={16} style={{ width: '100%' }}>
            <Row alignment="center" spacing={12}>
              <Text>Type</Text>
              <Picker selectedValue={type} onValueChange={setType} accessibilityLabel="Type de rêve">
                {DREAM_TYPES.map((value) => (
                  <Picker.Item key={value} label={DREAM_TYPE_LABELS[value]} value={value} />
                ))}
              </Picker>
            </Row>

            <Row alignment="center" spacing={12}>
              <Text>Tonalité</Text>
              <Picker selectedValue={tone} onValueChange={setTone} accessibilityLabel="Tonalité">
                {TONES.map((value) => (
                  <Picker.Item key={value} label={TONE_LABELS[value]} value={value} />
                ))}
              </Picker>
            </Row>

          </Column>
        </Host>
        {/* La clarté est une étoile filante : composant React Native, hors du Host. */}
        <ClarityPicker value={clarity} onChange={setClarity} />
      </Section>

      {/* 3. Les détails qui servent à retrouver le rêve */}
      <Section title="Détails" hint="Les tags permettent de retrouver ce rêve et de repérer des motifs.">
        <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} seedColor={theme.primary} style={{ width: '100%' }}>
          <Column spacing={12} style={{ width: '100%' }}>
            <TextInput
              value={characters}
              placeholder="Personnages (séparés par des virgules)"
              accessibilityLabel="Personnages"
              style={{ width: '100%' }}
            />
            <TextInput
              value={location}
              placeholder="Lieu du rêve (facultatif)"
              accessibilityLabel="Lieu"
              style={{ width: '100%' }}
            />
            <TextInput
              value={tags}
              placeholder="Tags : vol, océan, école… (au moins 2)"
              accessibilityLabel="Tags"
              autoCapitalize="none"
              style={{ width: '100%' }}
            />
          </Column>
        </Host>
      </Section>

      {error ? (
        <RNText accessibilityRole="alert" style={[styles.error, { color: theme.error }]}>
          {error}
        </RNText>
      ) : null}

      <Pressable
        onPress={handleSubmit}
        disabled={saving}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.submit,
          { backgroundColor: theme.primary, opacity: saving ? 0.6 : pressed ? 0.85 : 1 },
        ]}>
        <RNText style={[styles.submitText, { color: theme.onPrimary }]}>
          {saving ? 'Enregistrement…' : submitLabel}
        </RNText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  error: { fontSize: 14, textAlign: 'center' },
  submit: { paddingVertical: 16, borderRadius: Radius.md, alignItems: 'center' },
  submitText: { fontSize: 17, fontWeight: '700' },
});
