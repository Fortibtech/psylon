// src/screens/RegisterScreen.tsx
import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { AuthContext } from '../contexts/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

type FormStep2 = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  speciality?: string;
  bio?: string;
  timezone: string;
};

export default function RegisterScreen({ navigation }: Props) {
  const { signUp } = useContext(AuthContext);
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<'PATIENT' | 'PRACTITIONER' | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormStep2>({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      speciality: '',
      bio: '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Étape 1 : sélection du rôle
  const onSelectRole = (role: 'PATIENT' | 'PRACTITIONER') => {
    setSelectedRole(role);
    setStep(2);
  };

  // Étape 2 : envoi du formulaire d’inscription
  const onSubmitStep2 = async (data: FormStep2) => {
    if (!selectedRole) {
      setErrorMsg('Veuillez choisir un rôle');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await signUp({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        role: selectedRole,
        speciality: data.speciality,
        bio: data.bio,
        timezone: data.timezone,
      });
      navigation.replace('Login'); // Redirige vers la page de connexion après l’inscription
    } catch (e: any) {
      setErrorMsg('Erreur lors de l’inscription');
    } finally {
      setLoading(false);
    }
  };

  // Dimensions pour la carte
  const { width: SCREEN_WIDTH } = Dimensions.get('window');

  // Si on est à l’étape 1 (choix du rôle)
  if (step === 1) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.cardContainer}>
          <Text style={styles.logoText}>S’inscrire</Text>
          <View style={[styles.card, { paddingVertical: 30, alignItems: 'center' }]}>
            <Text style={styles.subtitle}>Choisissez votre rôle :</Text>

            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            <TouchableOpacity
              style={[
                styles.roleButton,
                selectedRole === 'PATIENT' && styles.roleSelected,
              ]}
              onPress={() => onSelectRole('PATIENT')}
              disabled={loading}
            >
              <Text style={styles.roleButtonText}>Patient</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleButton,
                selectedRole === 'PRACTITIONER' && styles.roleSelected,
              ]}
              onPress={() => onSelectRole('PRACTITIONER')}
              disabled={loading}
            >
              <Text style={styles.roleButtonText}>Praticien</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.goBack()}
              disabled={loading}
              style={{ marginTop: 20 }}
            >
              <Text style={styles.forgotText}>Retour</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // Étape 2 (formulaire complet)
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Titre « Formulaire d’inscription » au-dessus de la carte */}
      <View style={styles.header}>
        <Text style={styles.logoText}>Formulaire d’inscription</Text>
        <Text style={styles.subtitle}>
          <Text style={styles.bold}>{selectedRole}</Text>
        </Text>
      </View>

      {/* Carte blanche qui contient le formulaire (avec ScrollView interne) */}
      <View style={[styles.card, { maxWidth: Math.min(SCREEN_WIDTH * 0.9, 360) }]}>
        <ScrollView
          style={{ width: '100%' }}
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Affichage du message d’erreur global */}
          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

          {/* Champ Prénom */}
          <Controller
            control={control}
            name="firstName"
            rules={{ required: 'Le prénom est requis' }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Prénom"
                  placeholderTextColor="#888"
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {errors.firstName && (
                  <Text style={styles.errorText}>{errors.firstName.message}</Text>
                )}
                <View style={styles.underline} />
              </>
            )}
          />

          {/* Champ Nom */}
          <Controller
            control={control}
            name="lastName"
            rules={{ required: 'Le nom est requis' }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Nom"
                  placeholderTextColor="#888"
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {errors.lastName && (
                  <Text style={styles.errorText}>{errors.lastName.message}</Text>
                )}
                <View style={styles.underline} />
              </>
            )}
          />

          {/* Champ Email */}
          <Controller
            control={control}
            name="email"
            rules={{
              required: 'L’email est requis',
              pattern: {
                value: /^\S+@\S+$/i,
                message: 'Email invalide',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Email"
                  placeholderTextColor="#888"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {errors.email && (
                  <Text style={styles.errorText}>{errors.email.message}</Text>
                )}
                <View style={styles.underline} />
              </>
            )}
          />

          {/* Champ Mot de passe */}
          <Controller
            control={control}
            name="password"
            rules={{
              required: 'Le mot de passe est requis',
              minLength: { value: 6, message: 'Au moins 6 caractères' },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Mot de passe"
                  placeholderTextColor="#888"
                  secureTextEntry
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {errors.password && (
                  <Text style={styles.errorText}>{errors.password.message}</Text>
                )}
                <View style={styles.underline} />
              </>
            )}
          />

          {/* Champ Confirmation du mot de passe */}
          <Controller
            control={control}
            name="confirmPassword"
            rules={{
              required: 'Confirmation requise',
              validate: (value, formValues) =>
                value === formValues.password || 'Les mots de passe ne correspondent pas',
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Confirmer le mot de passe"
                  placeholderTextColor="#888"
                  secureTextEntry
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {errors.confirmPassword && (
                  <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
                )}
                <View style={styles.underline} />
              </>
            )}
          />

          {/* Si “Praticien” : afficher spécialité + bio */}
          {selectedRole === 'PRACTITIONER' && (
            <>
              {/* Spécialité */}
              <Controller
                control={control}
                name="speciality"
                rules={{ required: 'La spécialité est requise' }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <TextInput
                      placeholder="Spécialité"
                      placeholderTextColor="#888"
                      style={styles.input}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!loading}
                    />
                    {errors.speciality && (
                      <Text style={styles.errorText}>{errors.speciality.message}</Text>
                    )}
                    <View style={styles.underline} />
                  </>
                )}
              />

              {/* Bio */}
              <Controller
                control={control}
                name="bio"
                rules={{ required: 'La bio est requise' }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <TextInput
                      placeholder="Bio"
                      placeholderTextColor="#888"
                      style={[styles.input, { height: 80 }]}
                      multiline
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!loading}
                    />
                    {errors.bio && (
                      <Text style={styles.errorText}>{errors.bio.message}</Text>
                    )}
                    <View style={styles.underline} />
                  </>
                )}
              />
            </>
          )}

          {/* Fuseau horaire */}
          <Controller
            control={control}
            name="timezone"
            rules={{ required: 'Le fuseau horaire est requis' }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Fuseau horaire"
                  placeholderTextColor="#888"
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {errors.timezone && (
                  <Text style={styles.errorText}>{errors.timezone.message}</Text>
                )}
                <View style={styles.underline} />
              </>
            )}
          />

          {/* Bouton S’inscrire */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit(onSubmitStep2)}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Chargement...' : "S'inscrire"}
            </Text>
          </TouchableOpacity>

          {/* Lien « Revenir au choix du rôle » */}
          <TouchableOpacity
            onPress={() => setStep(1)}
            disabled={loading}
            style={{ marginTop: 12 }}
          >
            <Text style={styles.forgotText}>Revenir au choix du rôle</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // 1) Container principal (mint pâle)
  container: {
    flex: 1,
    backgroundColor: '#E0F2F1',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  // 2) ScrollView interne pour autoriser le défilement si nécessaire
  innerScroll: {
    alignItems: 'center',
    paddingVertical: 20,
    width: '100%',
  },

  // 3) Wrapper “carte” et titre
  cardContainer: {
    width: '100%',
    alignItems: 'center',
  },

  // 4) Texte “titre” (logo / en-tête)
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2E7D73',
    marginBottom: 24,
  },

  // 6) Sous-titre (étape ou rôle)
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    color: '#555',
  },

  // 7) Boutons de rôle (étape 1)
  roleButton: {
    backgroundColor: '#B2DFDB',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginBottom: 15,
    width: '60%',
    alignItems: 'center',
  },
  roleSelected: {
    backgroundColor: '#26A69A',
  },
  roleButtonText: {
    color: '#004D40',
    fontSize: 18,
    fontWeight: '600',
  },
  // 2) En-tête : titre au-dessus de la carte
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bold: {
    fontWeight: '700',
    color: '#2E7D73',
  },

  // 3) La carte blanche arrondie
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'stretch',

    // Ombres iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Élévation Android
    elevation: 5,
  },

  // 4) Styles de la ScrollView interne (formContent)
  formScrollContent: {
    alignItems: 'center',
    paddingBottom: 20,
  },

  
 

  // 6) Champs texte (sous-ligne)
  input: {
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
    width: '100%',
  },
  underline: {
    height: 1,
    backgroundColor: '#CCC',
    width: '100%',
    marginBottom: 16,
  },

  // 7) Bouton principal
  button: {
    backgroundColor: '#2E7D73',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#80CBC4',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },

  // 8) Lien « Mot de passe oublié », « Retour », « Revenir au choix du rôle »
  forgotText: {
    color: '#2E7D73',
    fontSize: 14,
    textDecorationLine: 'underline',
  },

  // 9) Texte d’erreur
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
});
