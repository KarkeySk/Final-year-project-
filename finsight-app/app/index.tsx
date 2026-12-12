import { Redirect } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { View, ActivityIndicator } from 'react-native';
import { colors } from '../src/theme/tokens';

export default function Index() {
  const { ready, hasOnboarded } = useApp();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }
  if (hasOnboarded) return <Redirect href="/(tabs)" />;
  return <Redirect href="/(auth)/welcome" />;
}
