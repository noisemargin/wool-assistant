import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { SettingsScreen } from '../screens/SettingsScreen';
import { ShoppingScreen } from '../screens/ShoppingScreen';
import { TaskBoardScreen } from '../screens/TaskBoardScreen';

type RootTabParamList = {
  TaskBoard: undefined;
  Shopping: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function RootTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          height: 72,
          paddingTop: 10,
          paddingBottom: 10,
          borderTopWidth: 0,
          backgroundColor: '#FFFFFF'
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700'
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconName = getTabIconName(route.name, focused);
          return <Ionicons color={color} name={iconName} size={size} />;
        }
      })}
    >
      <Tab.Screen component={TaskBoardScreen} name="TaskBoard" options={{ tabBarLabel: '任务' }} />
      <Tab.Screen component={ShoppingScreen} name="Shopping" options={{ tabBarLabel: '购物' }} />
      <Tab.Screen component={SettingsScreen} name="Settings" options={{ tabBarLabel: '设置' }} />
    </Tab.Navigator>
  );
}

function getTabIconName(routeName: keyof RootTabParamList, focused: boolean): keyof typeof Ionicons.glyphMap {
  switch (routeName) {
    case 'TaskBoard':
      return focused ? 'grid' : 'grid-outline';
    case 'Shopping':
      return focused ? 'bag' : 'bag-outline';
    case 'Settings':
      return focused ? 'settings' : 'settings-outline';
    default:
      return 'ellipse';
  }
}
