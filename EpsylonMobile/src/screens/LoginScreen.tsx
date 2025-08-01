// src/screens/LoginScreen.tsx
import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthContext } from '../contexts/AuthContext';
import { AuthStackParamList } from '../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

type FormData = {
  email: string;
  password: string;
};

export default function LoginScreen({ navigation }: Props) {
  const { signIn } = useContext(AuthContext);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ defaultValues: { email: '', password: '' } });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await signIn(data.email, data.password);
      // AuthContext gère la redirection vers AppStack
    } catch (e: any) {
      setErrorMsg('Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.cardContainer}>
        {/* Titre au-dessus de la “carte” si besoin, ou directement dans la carte */}
        <Text style={styles.logoText}>e-psylon</Text>

        <View style={styles.card}>
          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

          {/* Champ Email */}
          <Controller
            control={control}
            name="email"
            rules={{
              required: 'L’email est requis',
              pattern: {
                value: /^\S+@\S+$/i,
                message: 'Adresse email invalide',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  placeholder="Email"
                  placeholderTextColor="#888"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!loading}
                />
                {/* Si erreur de validation, on l’affiche sous le champ */}
                {errors.email && (
                  <Text style={styles.errorText}>{errors.email.message}</Text>
                )}
                {/* Petite ligne de séparation */}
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

          {/* Bouton Se connecter */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Chargement...' : 'Se connecter'}
            </Text>
          </TouchableOpacity>

          {/* Lien “Mot de passe oublié?” */}
          <TouchableOpacity
            onPress={() => {
              /* navigation vers un éventuel ForgotPassword */
            }}
            disabled={loading}
          >
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Section “Pas encore de compte ? Créer un compte” */}
      <View style={styles.footer}>
        <Text style={styles.noAccountText}>Pas encore de compte ?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.createAccountText}>Créer un compte</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// Obtenir la largeur de l’écran pour que la carte ait un maxWidth raisonnable
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const styles = StyleSheet.create({
  // 1. Container principal : vert pâle (mint), centré verticalement
  container: {
    flex: 1,
    backgroundColor: '#E0F2F1',      // vert très clair
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  // 2. Tout le bloc “carte + titre” centré
  cardContainer: {
    width: '100%',
    alignItems: 'center',
  },

  // 3. Texte “e-psylon” (logo/titre)
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2E7D73',                // un vert plus foncé
    marginBottom: 24,
  },

  // 4. La carte blanche arrondie
  card: {
    width: '100%',
    maxWidth: Math.min(SCREEN_WIDTH * 0.9, 360), // largeur max 90% ou 360pts
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 30,
    // Ombre (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Ombre (Android)
    elevation: 5,
  },

  // 5. Styles communs aux champs TextInput
  input: {
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
    // on enlève la bordure pour créer nous-mêmes une “ligne”
  },

  // Petite ligne sous chaque TextInput :
  underline: {
    height: 1,
    backgroundColor: '#CCC',
    marginBottom: 16,
  },

  // 6. Bouton “Se connecter”
  button: {
    backgroundColor: '#2E7D73',      // vert plus foncé
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#80CBC4',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },

  // 7. Texte “Mot de passe oublié ?”
  forgotText: {
    color: '#2E7D73',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    textDecorationLine: 'underline',
  },

  // 8. Section du bas “Pas encore de compte ?”
  footer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  noAccountText: {
    color: '#555',
    fontSize: 14,
  },
  createAccountText: {
    color: '#2E7D73',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },

  // 9. Texte d’erreur (sous chaque champ)
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    marginBottom: 8,
  },
});
