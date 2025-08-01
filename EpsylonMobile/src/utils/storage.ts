import AsyncStorage from '@react-native-async-storage/async-storage';

export const storeToken = async (token: string) => {
  try {
    await AsyncStorage.setItem('@token', token);
  } catch (e) {
    console.error('Erreur stockage token', e);
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('@token');
  } catch (e) {
    console.error('Erreur lecture token', e);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await AsyncStorage.removeItem('@token');
  } catch (e) {
    console.error('Erreur suppression token', e);
  }
};
