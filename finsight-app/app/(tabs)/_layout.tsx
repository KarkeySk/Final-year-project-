import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../../src/theme/tokens';
import { Platform } from 'react-native';

type TabIconProps = { color: unknown; size: number };

function TabIcon({ name, color, size }: TabIconProps & { name: keyof typeof MaterialIcons.glyphMap }) {
  const resolved = typeof color === 'string' ? color : colors.primary;
  return <MaterialIcons name={name} size={size} color={resolved} />;
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.onSurfaceVariant,
      tabBarStyle: { backgroundColor: colors.surfaceContainerLowest, borderTopColor: colors.outlineVariant + '66', height: Platform.OS === 'ios' ? 88 : 68, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 24 : 10 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: (p) => <TabIcon name="home" {...p} /> }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transactions', tabBarIcon: (p) => <TabIcon name="receipt-long" {...p} /> }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics', tabBarIcon: (p) => <TabIcon name="insights" {...p} /> }} />
      <Tabs.Screen name="insights" options={{ title: 'AI Insights', tabBarIcon: (p) => <TabIcon name="auto-awesome" {...p} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: (p) => <TabIcon name="person" {...p} /> }} />
    </Tabs>
  );
}
