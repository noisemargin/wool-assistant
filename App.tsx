import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';

import { RootTabs } from './src/navigation/RootTabs';
import { WoolAppProvider } from './src/state/WoolAppProvider';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F4F7FB'
  }
};

export default function App() {
  return (
    <WoolAppProvider>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar style="dark" />
        <RootTabs />
      </NavigationContainer>
    </WoolAppProvider>
  );
}
