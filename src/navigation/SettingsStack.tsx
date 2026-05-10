import { Ionicons } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { PresetLibraryScreen } from '../screens/PresetLibraryScreen';
import { SettingsHomeScreen } from '../screens/SettingsHomeScreen';
import { WoolLogScreen } from '../screens/WoolLogScreen';

type SettingsStackParamList = {
  SettingsHome: undefined;
  PresetLibrary: undefined;
  WoolLog: undefined;
};

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: '#2B2B2B',
        headerTitleStyle: {
          fontSize: 17,
          fontWeight: '700'
        },
        contentStyle: {
          backgroundColor: '#F7F4F2'
        },
        headerStyle: {
          backgroundColor: '#F7F4F2'
        }
      }}
    >
      <Stack.Screen component={SettingsHomeScreen} name="SettingsHome" options={{ headerShown: false }} />
      <Stack.Screen component={PresetLibraryScreen} name="PresetLibrary" options={{ title: '组件库' }} />
      <Stack.Screen component={WoolLogScreen} name="WoolLog" options={{ title: '羊毛日志' }} />
    </Stack.Navigator>
  );
}
