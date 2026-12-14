// src/app/dream/[id].tsx
// Écran de modification d'un rêve. Route : /dream/<id>
// Charge le rêve, pré-remplit DreamForm, enregistre puis revient au Journal.

import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, Text, View } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { StarField } from '@/components/StarField';
import { Radius } from '@/constants/theme';
import { deleteDream, dreamToInput, getDream, updateDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

export default function EditDreamScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [dream, setDream] = useState<Dream | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const found = await getDream(db, id);
        if (!cancelled) setDream(found);
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db, id]);

  const remove = async (dreamId: string) => {
    try {
      await deleteDream(db, dreamId);
      router.navigate('/journal');
    } catch (error) {
      console.error(error);
    }
  };

  // Confirmation avant suppression définitive.
  // Alert.alert n'affiche rien sur le web : on utilise window.confirm à la place.
  const confirmDelete = (dreamId: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm('Supprimer définitivement ce rêve ?')) remove(dreamId);
      return;
    }
    Alert.alert('Supprimer ce rêve ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => remove(dreamId) },
    ]);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!dream) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.background,
        }}>
        <Text style={{ color: theme.textSecondary }}>Rêve introuvable.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StarField />
      <DreamForm
        initialValue={dreamToInput(dream)}
        submitLabel="Enregistrer les modifications"
        onSubmit={async (input) => {
          await updateDream(db, dream.id, input);
          router.navigate('/journal');
        }}
      />
      <Pressable
        onPress={() => confirmDelete(dream.id)}
        accessibilityRole="button"
        accessibilityLabel="Supprimer le rêve"
        style={({ pressed }) => ({
          marginHorizontal: 16,
          marginBottom: 16,
          padding: 14,
          borderRadius: Radius.md,
          borderWidth: 1,
          borderColor: theme.error,
          alignItems: 'center',
          opacity: pressed ? 0.6 : 1,
        })}>
        <Text style={{ color: theme.error, fontSize: 16, fontWeight: '600' }}>
          Supprimer ce rêve
        </Text>
      </Pressable>
    </View>
  );
}
