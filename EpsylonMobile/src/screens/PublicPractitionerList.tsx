import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { PublicStackParamList } from '../navigation/PublicStack';

type NavigationProp = NativeStackNavigationProp<PublicStackParamList>;

type User = {
  id: number
  email: string
  nom: string
  prenom: string
  photoUrl?: string | null
  timezone?: string
  speciality: string
  bio: string
}

export default function PublicPractitionerList() {
  const [practitioners, setPractitioners] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    axios
      .get<User[]>('https://mel.maximuss-dev.com/practitioners', {
        headers: { Accept: 'application/json' },
      })
      .then((resp) => {
        setPractitioners(Array.isArray(resp.data) ? resp.data : resp.data['member'] || []);
      })
      .catch((err) => {
        if (err.response?.status === 500) { setError('Erreur serveur.'); }
        else if (err.response?.status === 404) { setError('Aucune donnée.'); }
        else { setError('Chargement impossible.'); }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.loginText}>Connexion / Inscription</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Découvrez nos praticiens</Text>

      {loading && (
        <ActivityIndicator size="large" color="#3cb371" style={styles.loadingIndicator} />
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
      {!loading && !error && practitioners.length === 0 && (
        <Text style={styles.noResults}>Aucun praticien trouvé.</Text>
      )}

      {practitioners.map((pract) => (
        <TouchableOpacity
          key={pract.id}
          style={styles.card}
          onPress={() => navigation.navigate('PractitionerDetail', { id: pract.id })}
        >
          {pract.photoUrl && (
            <Image source={{ uri: pract.photoUrl }} style={styles.image} />
          )}
          <View style={styles.cardContent}>
            <Text style={styles.name}>
              {pract.prenom} {pract.nom}
            </Text>
            <Text style={styles.speciality}>{pract.speciality}</Text>
            <Text style={styles.bio}>{pract.bio}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    flex: 1,
  },
  loginButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#3cb371',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginTop: 50,
  },
  loginText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: 12,
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
  },
  speciality: {
    color: '#3cb371',
    textTransform: 'capitalize',
    marginTop: 4,
  },
  bio: {
    color: '#666',
    marginTop: 8,
    fontSize: 14,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginVertical: 12,
  },
  noResults: {
    textAlign: 'center',
    color: '#666',
    marginVertical: 12,
  },
  loadingIndicator: {
    marginVertical: 20,
  },
});
