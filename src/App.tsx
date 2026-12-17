import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DemoMap } from './features/guidance/DemoMap';
import { Guidance } from './features/guidance/Guidance';
import { loadDemoRoutes } from './integrations/airport/demo';
import type { LoadRoutes, Route } from './navigation/routes';

const loadRoutes: LoadRoutes = loadDemoRoutes;

function Airport() {
  const [attempt, setAttempt] = useState(0);
  const [routes, setRoutes] = useState<readonly Route[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    loadRoutes(signal)
      .then((data) => {
        if (signal.aborted) return;
        if (data.length) setRoutes(data);
        else setError('暂时没有可用路线');
      })
      .catch(() => {
        if (!signal.aborted) setError('路线加载失败，请检查网络');
      });
    return () => controller.abort();
  }, [attempt]);

  if (routes) return <Guidance routes={routes} MapView={DemoMap} demo />;
  if (!error) return <ActivityIndicator accessibilityLabel="加载路线" />;
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Text>{error}</Text>
      <Button
        title="重试"
        onPress={() => {
          setError('');
          setAttempt(attempt + 1);
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <Airport />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', backgroundColor: '#f5f7fc' },
});
