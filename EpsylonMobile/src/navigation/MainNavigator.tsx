import React, { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext } from '../contexts/AuthContext';
import AppStackNavigator from './AppStack';
import PublicStackNavigator from './PublicStack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

export type RootStackParamList = {
  PublicStack: undefined;
  AppStack: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

export default function MainNavigator() {
const { token, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#3cb371" />
      </View>
    );
  }

    return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {token ? ( // <= ici !
        <RootStack.Screen name="AppStack" component={AppStackNavigator} />
      ) : (
        <RootStack.Screen name="PublicStack" component={PublicStackNavigator} />
      )}
    </RootStack.Navigator>
  );

}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
