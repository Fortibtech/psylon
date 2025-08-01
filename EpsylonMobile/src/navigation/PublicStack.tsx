import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PublicPractitionerList from '../screens/PublicPractitionerList';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PublicPractitionerDetail from '../screens/PublicPractitionerDetail';

export type PublicStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  PractitionerDetail: { id: number };
};

const Stack = createNativeStackNavigator<PublicStackParamList>();

export default function PublicStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={PublicPractitionerList} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="PractitionerDetail" component={PublicPractitionerDetail} />

    </Stack.Navigator>
  );
}
