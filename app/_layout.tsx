import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Theme from "../lib/theme";
import { installGlobalErrorHandler } from '../lib/installGlobalErrorHandler';
import { patchNativeEventEmitter } from '../lib/patchNativeEventEmitter';
import { AuthProvider } from "../lib/authContext";
import { ThemeProvider, useTheme } from "../lib/themeContext";
import { TutorialProvider, useTutorial } from "../lib/tutorialContext";
import AuthScreen from "../components/auth/AuthScreen";
import LoadingScreen from "../components/auth/LoadingScreen";
import TutorialScreen from "../components/onboarding/TutorialScreen";
import { NotificationHandler } from "../components/NotificationHandler";
import { ClerkProvider, ClerkLoaded, useAuth } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';

const tokenCache = {
  async getToken(key: string) {
    try {
      return Platform.OS === 'web'
        ? await AsyncStorage.getItem(key)
        : await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error('Could not read persisted Clerk session token:', error);
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.setItem(key, value);
      } else {
        await SecureStore.setItemAsync(key, value);
      }
    } catch (error) {
      console.error('Could not persist Clerk session token:', error);
      throw error;
    }
  },
};

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

function RootLayoutNav() {
  const { isLoaded, isSignedIn } = useAuth();
  const { colors, isDark } = useTheme();
  const { hasSeenTutorial, setHasSeenTutorial, isLoading: tutorialLoading } = useTutorial();


  if (!isLoaded || tutorialLoading) {
    return <LoadingScreen />;
  }

  if (!isSignedIn) {
    return <AuthScreen />;
  }

  if (!hasSeenTutorial) {
    return (
      <TutorialScreen onComplete={() => setHasSeenTutorial(true)} />
    );
  }

  return (
    <NotificationHandler>
      <StatusBar style={isDark ? "light" : "dark"} backgroundColor={colors.background.primary} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.brand.primary },
          headerTintColor: colors.text.inverse,
          headerTitleStyle: {
            fontWeight: Theme.fontWeight.bold as any,
            fontSize: Theme.fontSize.lg,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      </Stack>
    </NotificationHandler>
  );
}

export default function RootLayout() {
  if (!publishableKey) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#fff' }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#111' }}>App setup required</Text>
        <Text style={{ fontSize: 16, color: '#444' }}>
          The Clerk publishable key is missing. Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to the project’s .env file, then restart Expo.
        </Text>
      </View>
    );
  }

  try {
    try { patchNativeEventEmitter(); } catch { /* best-effort */ }
    installGlobalErrorHandler();
  } catch { /* ignore */ }

  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ClerkLoaded>
        <ThemeProvider>
          <AuthProvider>
            <TutorialProvider>
              <RootLayoutNav />
            </TutorialProvider>
          </AuthProvider>
        </ThemeProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: '#111' }}>Something went wrong</Text>
      <Text style={{ fontSize: 16, color: '#444' }}>
        {error.message || 'An unexpected error occurred. Please try again.'}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => { void retry(); }}
        style={{ alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10, backgroundColor: '#08796B' }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>Try again</Text>
      </Pressable>
    </View>
  );
}
