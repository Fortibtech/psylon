import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import axios from 'axios';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { PublicStackParamList } from '../navigation/PublicStack';
import { useAuth } from '../contexts/AuthContext';

type PractitionerUser = {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  photoUrl?: string;
  timezone?: string;
  speciality: string;
  bio: string;
};

type AvailabilitySlot = {
  id: number;
  startAt: string;
  endAt: string;
};

type DetailRouteProp = RouteProp<PublicStackParamList, 'PractitionerDetail'>;

export default function PublicPractitionerDetail() {
  const navigation = useNavigation();
  const route = useRoute<DetailRouteProp>();
  const { id } = route.params as { id: number };
  const { token } = useAuth();

  const [practitioner, setPractitioner] = useState<PractitionerUser | null>(null);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    axios
      .get(`https://mel.maximuss-dev.com/practitioners/${id}`)
      .then((resp) => setPractitioner(resp.data))
      .catch(() => setError('Impossible de charger le praticien.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    axios
      .get(`https://mel.maximuss-dev.com/practitioners/${id}/availability-slots`)
      .then((resp) =>
        setSlots(Array.isArray(resp.data) ? resp.data : resp.data['hydra:member'] || [])
      )
      .catch(() => setError('Impossible de charger les créneaux.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = (slotId: number) => {
    if (!token) {
      Alert.alert('Connexion requise', 'Vous devez être connecté pour réserver.', [
        {
          text: 'Se connecter',
          onPress: () => navigation.navigate('Login' as never),
        },
        { text: 'Annuler', style: 'cancel' },
      ]);
    } else {
      navigation.navigate('Booking' as never, { slotId } as never);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#3cb371" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.linkText}>← Retour à la liste</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!practitioner) {
    return (
      <View style={styles.centered}>
        <Text>Praticien introuvable.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.linkText}>← Retour à la liste</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.linkText}>← Retour à la liste</Text>
      </TouchableOpacity>

      <View style={styles.avatarWrap}>
        {practitioner.photoUrl ? (
          <Image source={{ uri: practitioner.photoUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ fontSize: 32, color: '#aaa' }}>
              {practitioner.prenom[0]}
              {practitioner.nom[0]}
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.name}>{practitioner.prenom} {practitioner.nom}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{practitioner.speciality}</Text>
      </View>

      {!!practitioner.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>À propos</Text>
          <Text style={styles.bio}>{practitioner.bio}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Créneaux disponibles</Text>
        {slots.length === 0 ? (
          <Text style={{ color: '#888', marginTop: 8 }}>Aucun créneau disponible pour le moment.</Text>
        ) : (
          slots.map((slot) => {
            const start = new Date(slot.startAt);
            const end = new Date(slot.endAt);
            const formatted = `${start.toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })} de ${start.toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
            })} à ${end.toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
            })}`;
            return (
              <View key={slot.id} style={styles.slotRow}>
                <Text style={styles.slotText}>{formatted}</Text>
                <TouchableOpacity
                  style={styles.bookBtn}
                  onPress={() => handleBook(slot.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.bookBtnText}>Réserver</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f0fdf4',
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
  },
  linkText: {
    color: '#2979ff',
    fontSize: 16,
    marginBottom: 12,
    marginTop: 46,
  },
  avatarWrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    marginBottom: 6,
    backgroundColor: '#e0e0e0',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#222',
    textAlign: 'center',
    marginBottom: 2,
  },
  badge: {
    alignSelf: 'center',
    backgroundColor: '#3cb371',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
    marginBottom: 16,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  section: {
    marginBottom: 22,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 6,
    color: '#222',
  },
  bio: {
    color: '#666',
    fontSize: 15,
    marginBottom: 10,
    marginTop: 2,
  },
  slotRow: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
  },
  slotText: {
    color: '#333',
    flex: 1,
    marginRight: 10,
    fontSize: 15,
  },
  bookBtn: {
    backgroundColor: '#2979ff',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 9,
  },
  bookBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 18,
  },
});
