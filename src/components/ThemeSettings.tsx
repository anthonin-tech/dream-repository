// src/components/ThemeSettings.tsx
// Bouton de réglage de l'apparence et fenêtre de choix : Automatique (suit le
// téléphone), Clair ou Sombre. Le choix est enregistré par use-theme-preference.

import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { type ThemePreference, setThemePreference, useThemePreference } from '@/hooks/use-theme-preference';
import { useTheme } from '@/hooks/use-theme';

const OPTIONS: { value: ThemePreference; label: string; hint: string }[] = [
  { value: 'system', label: 'Automatique', hint: 'Suit le réglage du téléphone' },
  { value: 'light', label: 'Clair', hint: 'Fond lumineux' },
  { value: 'dark', label: 'Sombre', hint: 'Fond nuit, plus doux le soir' },
];

export function ThemeSettings() {
  const theme = useTheme();
  const preference = useThemePreference();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Bouton rond avec une icône « contraste » : un disque à moitié rempli */}
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Réglages de l'apparence"
        hitSlop={8}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
        ]}>
        <View style={[styles.icon, { borderColor: theme.text }]}>
          <View style={[styles.iconHalf, { backgroundColor: theme.text }]} />
        </View>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        {/* Toucher le fond ferme la fenêtre */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          {/* Pressable vide : empêche la fermeture quand on touche la carte elle-même */}
          <Pressable
            style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => {}}>
            <Text style={[styles.title, { color: theme.text }]}>Apparence</Text>

            {OPTIONS.map((option) => {
              const selected = preference === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setThemePreference(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.row,
                    {
                      backgroundColor: selected ? theme.backgroundElement : 'transparent',
                      borderColor: selected ? theme.primary : theme.border,
                    },
                  ]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: theme.text }]}>{option.label}</Text>
                    <Text style={[styles.hint, { color: theme.textSecondary }]}>{option.hint}</Text>
                  </View>
                  <View style={[styles.radio, { borderColor: selected ? theme.primary : theme.textSecondary }]}>
                    {selected && <View style={[styles.radioDot, { backgroundColor: theme.primary }]} />}
                  </View>
                </Pressable>
              );
            })}

            <Pressable
              onPress={() => setOpen(false)}
              accessibilityRole="button"
              style={[styles.close, { backgroundColor: theme.primary }]}>
              <Text style={[styles.closeText, { color: theme.onPrimary }]}>Fermer</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, overflow: 'hidden' },
  iconHalf: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 7 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  card: { borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, padding: 20, gap: 10 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  label: { fontSize: 16, fontWeight: '600' },
  hint: { fontSize: 13 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  close: { marginTop: 6, paddingVertical: 14, borderRadius: Radius.sm, alignItems: 'center' },
  closeText: { fontSize: 16, fontWeight: '700' },
});
