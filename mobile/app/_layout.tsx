import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'IconGen',
            headerShown: true
          }}
        />
        <Stack.Screen
          name="generate"
          options={{
            title: 'Generate Icon',
            presentation: 'modal'
          }}
        />
      </Stack>
    </>
  );
}
