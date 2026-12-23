import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from './theme';

export type ThemeMode = 'light' | 'dark';

interface ThemeColors {
  background: {
    primary: string;
    secondary: string;
    tertiary: string;
    overlay: string;
    glass: string;
    glassDark: string;
    glassLight: string;
    glassMedium: string;
    gradient: [string, string];
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    inverse: string;
    accent: string;
    muted: string;
  };
  border: {
    light: string;
    medium: string;
    dark: string;
    focus: string;
    glass: string;
  };
  brand: {
    primary: string;
    secondary: string;
    tertiary: string;
    gradient: [string, string];
    gradientAlt: [string, string];
    gradientWarm: [string, string];
    gradientCool: [string, string];
    gradientSunset: [string, string];
    gradientOcean: [string, string];
    gradientForest: [string, string];
    gradientRoyal: [string, string];
  };
  status: {
    success: string;
    successLight: string;
    warning: string;
    warningLight: string;
    error: string;
    errorLight: string;
    info: string;
    infoLight: string;
  };
  card: {
    background: string;
    backgroundDark: string;
    backgroundGlass: string;
    backgroundGlassDark: string;
    shadow: string;
    border: string;
    borderGlass: string;
  };
  button: {
    primary: string;
    primaryHover: string;
    secondary: string;
    secondaryHover: string;
    success: string;
    warning: string;
    error: string;
    disabled: string;
  };
  category: {
    health: string;
    work: string;
    learning: string;
    lifestyle: string;
  };
  surface: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
}

const lightTheme: ThemeColors = {
  background: {
    primary: '#F4F7F5',
    secondary: '#EEF4F2', // Slight gray
    tertiary: '#F1F3F5', // Card backgrounds
    overlay: 'rgba(0, 0, 0, 0.5)',
    glass: '#FFFFFF',
    glassDark: '#EEF4F2',
    glassLight: '#FFFFFF',
    glassMedium: '#EEF4F2',
    gradient: ['#FFFFFF', '#EEF4F2'],
  },
  text: {
    primary: '#101D22', // Near black
    secondary: '#4A4A4A', // Dark gray
    tertiary: '#62716E', // Medium gray
    inverse: '#FFFFFF', // White for dark backgrounds
    accent: '#07584F',
    muted: '#6A6A6A',
  },
  border: {
    light: 'rgba(0, 0, 0, 0.06)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.15)',
    focus: '#08796B',
    glass: 'rgba(0, 0, 0, 0.04)',
  },
  brand: {
    primary: '#08796B',
    secondary: '#1F9886',
    tertiary: '#8AD8C9',
    gradient: ['#08796B', '#07584F'] as [string, string],
    gradientAlt: ['#1F9886', '#08796B'] as [string, string],
    gradientWarm: ['#08796B', '#10463F'] as [string, string],
    gradientCool: ['#07584F', '#08796B'] as [string, string],
    gradientSunset: ['#1F9886', '#07584F'] as [string, string],
    gradientOcean: ['#08796B', '#102F32'] as [string, string],
    gradientForest: ['#08796B', '#10463F'] as [string, string],
    gradientRoyal: ['#07584F', '#1F9886'] as [string, string],
  },
  status: {
    success: '#16A34A', // Green
    successLight: '#DCFCE7',
    warning: '#D97706', // Amber
    warningLight: '#FEF3C7',
    error: '#DC2626', // Red
    errorLight: '#FEE2E2',
    info: '#08796B',
    infoLight: '#FEE2E2',
  },
  card: {
    background: '#FFFFFF',
    backgroundDark: '#EEF4F2',
    backgroundGlass: '#FFFFFF',
    backgroundGlassDark: '#EEF4F2',
    shadow: '#94A3B8',
    border: 'rgba(0, 0, 0, 0.06)',
    borderGlass: 'rgba(0, 0, 0, 0.04)',
  },
  button: {
    primary: '#08796B',
    primaryHover: '#07584F',
    secondary: '#F1F3F5',
    secondaryHover: '#E2E8F0',
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626',
    disabled: '#CBD5E1',
  },
  category: {
    health: '#16A34A', // Green
    work: '#2563EB', // Blue
    learning: '#08796B',
    lifestyle: '#D97706', // Amber
  },
  surface: {
    primary: '#FFFFFF',
    secondary: '#EEF4F2',
    tertiary: '#F1F3F5',
  },
};

const darkTheme: ThemeColors = {
  background: {
    primary: '#101D22', // True dark black
    secondary: '#192B31', // Slightly lighter black
    tertiary: '#23383F', // Card backgrounds
    overlay: 'rgba(0, 0, 0, 0.9)',
    glass: 'rgba(20, 20, 20, 0.95)',
    glassDark: 'rgba(10, 10, 10, 0.98)',
    glassLight: 'rgba(26, 26, 26, 0.95)',
    glassMedium: 'rgba(20, 20, 20, 0.9)',
    gradient: ['#101D22', '#192B31'],
  },
  text: {
    primary: '#FFFFFF', // Pure white
    secondary: '#A0A0A0', // Muted gray
    tertiary: '#666666', // Darker gray
    inverse: '#101D22', // Dark for light backgrounds
    accent: '#08796B',
    muted: '#808080',
  },
  border: {
    light: 'rgba(255, 255, 255, 0.08)',
    medium: 'rgba(255, 255, 255, 0.12)',
    dark: 'rgba(255, 255, 255, 0.2)',
    focus: '#08796B',
    glass: 'rgba(255, 255, 255, 0.06)',
  },
  brand: {
    primary: '#08796B',
    secondary: '#1F9886',
    tertiary: '#07584F',
    gradient: ['#08796B', '#07584F'] as [string, string],
    gradientAlt: ['#1F9886', '#08796B'] as [string, string],
    gradientWarm: ['#08796B', '#10463F'] as [string, string],
    gradientCool: ['#07584F', '#08796B'] as [string, string],
    gradientSunset: ['#1F9886', '#07584F'] as [string, string],
    gradientOcean: ['#08796B', '#102F32'] as [string, string],
    gradientForest: ['#08796B', '#10463F'] as [string, string],
    gradientRoyal: ['#07584F', '#1F9886'] as [string, string],
  },
  status: {
    success: '#22C55E', // Green
    successLight: 'rgba(34, 197, 94, 0.15)',
    warning: '#F59E0B', // Amber
    warningLight: 'rgba(245, 158, 11, 0.15)',
    error: '#EF4444', // Red
    errorLight: 'rgba(239, 68, 68, 0.15)',
    info: '#08796B',
    infoLight: 'rgba(8, 121, 107, 0.15)',
  },
  card: {
    background: '#192B31',
    backgroundDark: '#101D22',
    backgroundGlass: '#23383F',
    backgroundGlassDark: '#0F0F0F',
    shadow: '#000000',
    border: 'rgba(255, 255, 255, 0.06)',
    borderGlass: 'rgba(255, 255, 255, 0.04)',
  },
  button: {
    primary: '#08796B',
    primaryHover: '#EF4444',
    secondary: '#23383F',
    secondaryHover: '#262626',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    disabled: '#333333',
  },
  category: {
    health: '#22C55E', // Green
    work: '#3B82F6', // Blue
    learning: '#08796B',
    lifestyle: '#F59E0B', // Amber
  },
  surface: {
    primary: '#192B31',
    secondary: '#23383F',
    tertiary: '#262626',
  },
};

interface ThemeContextType {
  themeMode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'settings:theme';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');

  const isDark = themeMode === 'dark';
  const colors = isDark ? darkTheme : lightTheme;

  useEffect(() => {
    loadThemeFromStorage();
  }, []);

  const loadThemeFromStorage = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (typeof savedTheme === 'string' && savedTheme.length > 0) {
        try {
          const parsedTheme = JSON.parse(savedTheme) as string;
          if (parsedTheme === 'system') {
            setThemeModeState('light');
          } else if (parsedTheme === 'light' || parsedTheme === 'dark') {
            setThemeModeState(parsedTheme as ThemeMode);
          }
        } catch (e) {
          console.warn('Ignored invalid theme in storage:', e);
        }
      }
    } catch (error) {
      console.error('Failed to load theme from storage:', error);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      setThemeModeState(mode);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(mode));
      try {
        const { setAndroidLauncherIcon } = await import('./androidIconSwitcher');
        if (mode === 'dark') {
          setAndroidLauncherIcon('dark');
        } else if (mode === 'light') {
          setAndroidLauncherIcon('light');
        } else {
          setAndroidLauncherIcon('default');
        }
      } catch (e) {
        // ignore if native module not available
      }
    } catch (error) {
      console.error('Failed to save theme to storage:', error);
    }
  };

  const value: ThemeContextType = {
    themeMode,
    colors,
    isDark,
    setThemeMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
