import { HabitsProvider } from '../../hooks/useHabits';
import { useAuth } from '@clerk/clerk-expo';
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform, View } from "react-native";
import { useTheme } from "../../lib/themeContext";
import Theme from "../../lib/theme";
import TimerPill from "../../components/TimerPill";

export default function TabsLayout() {
  const { colors, isDark } = useTheme();

  const { userId } = useAuth();
  if (!userId) return null;
  return (
    <HabitsProvider key={userId} account={userId}>
      <View style={{ flex: 1 }}>
        <TimerPill />
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: isDark ? "#65DCC4" : colors.brand.primary,
            tabBarInactiveTintColor: colors.text.tertiary,
            tabBarStyle: {
              backgroundColor: isDark ? colors.background.primary : '#FFFFFF',
              borderTopColor: isDark ? colors.border.light : colors.border.light,
              borderTopWidth: 1,
              width: '100%',
              maxWidth: 960,
              alignSelf: 'center',
              borderTopLeftRadius: Platform.OS === 'web' ? 18 : 0,
              borderTopRightRadius: Platform.OS === 'web' ? 18 : 0,
              paddingBottom: Platform.OS === 'ios' ? 24 : 12,
              paddingTop: 12,
              height: Platform.OS === 'ios' ? 88 : 68,
            },
            tabBarLabelStyle: {
              fontSize: Theme.fontSize.xs,
              fontWeight: Theme.fontWeight.medium as any,
              marginTop: 2,
            },
            tabBarIconStyle: {
              marginTop: 4,
            },
          }}
        >
          <Tabs.Screen
            name="home"
            options={{
              title: "Today",
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons
                  name={focused ? "home" : "home-outline"}
                  color={color}
                  size={size}
                />
              )
            }}
          />

          <Tabs.Screen
            name="stats"
            options={{
              title: "Insights",
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons
                  name={focused ? "bar-chart" : "bar-chart-outline"}
                  color={color}
                  size={size}
                />
              )
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: "Settings",
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons
                  name={focused ? "settings" : "settings-outline"}
                  color={color}
                  size={size}
                />
              )
            }}
          />
        </Tabs>
      </View>
    </HabitsProvider>
  );
}
