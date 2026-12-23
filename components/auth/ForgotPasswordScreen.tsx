import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Keyboard,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/themeContext';
import { useSignIn } from '@clerk/clerk-expo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ForgotPasswordScreenProps {
  onBackToLogin: () => void;
  onSwitchToResetPassword?: (email: string, token: string) => void;
}

export default function ForgotPasswordScreen({ onBackToLogin, onSwitchToResetPassword }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const { colors } = useTheme();
  const { signIn, isLoaded } = useSignIn();
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e: any) => {
      setKeyboardVisible(true);
      if (e?.endCoordinates?.height) setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
      setKeyboardHeight(0);
    });
    return () => { showSub.remove(); hideSub.remove(); };
  }, []);

  const contentBottomPadding = useMemo(() => {
    const base = 40;
    if (Platform.OS === 'android') {
      const extra = Math.max(0, keyboardHeight - insets.bottom);
      return base + extra;
    }
    return base;
  }, [keyboardHeight, insets?.bottom]);

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    try {
      setIsLoading(true);
      if (!isLoaded) return;
      // Create the sign-in attempt first, then explicitly prepare the reset
      // factor. Clerk rejects combining these into one call in the current flow.
      await signIn!.create({ identifier: email.trim() });
      const resetFactor = signIn!.supportedFirstFactors?.find(
        (factor: any) => factor.strategy === 'reset_password_email_code'
      ) as { strategy: 'reset_password_email_code'; emailAddressId: string } | undefined;
      if (!resetFactor?.emailAddressId) {
        throw new Error('Password reset by email is not enabled for this account.');
      }
      await signIn!.prepareFirstFactor(resetFactor);
      setIsEmailSent(true);
      Alert.alert('Email Sent!', 'A password reset code has been sent to your email. Enter it in the next step.');
    } catch (error: any) {
      const clerkError = error.errors?.[0];
      Alert.alert(
        'Could not send reset code',
        clerkError?.longMessage || clerkError?.message || error.message ||
          'Check that this email belongs to an account with password sign-in enabled.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getInputStyle = (inputName: string) => [
    styles.inputWrapper,
    focusedInput === inputName && styles.inputWrapperFocused,
  ];

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? (insets.top + 20) : 0}
    >
      {/* Dark Background */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.background} />
      </View>

      <ScrollView 
        contentContainerStyle={[
          styles.scrollContent,
          isKeyboardVisible && styles.scrollContentKeyboard,
          { paddingBottom: contentBottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={true}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Button */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={onBackToLogin}
          disabled={isLoading}
        >
          <Ionicons name="arrow-back" size={24} color="#08796B" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/images/icon.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Main Card */}
        <View style={styles.card}>
          {!isEmailSent ? (
            <>
              <View style={styles.iconContainer}>
                <Ionicons name="lock-open-outline" size={48} color="#08796B" />
              </View>

              <View style={styles.header}>
                <Text style={styles.title}>Forgot Password?</Text>
                <Text style={styles.subtitle}>
                  Enter your email and we'll send you a link to reset your password.
                </Text>
              </View>

              <View style={styles.form}>
                {/* Email Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Email</Text>
                  <View style={getInputStyle('email')}>
                    <View style={styles.inputIconContainer}>
                      <Ionicons 
                        name="mail" 
                        size={18} 
                        color={focusedInput === 'email' ? '#08796B' : '#6B7280'}
                      />
                    </View>
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      placeholder="Enter your email"
                      placeholderTextColor="#6B7280"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isLoading}
                      onFocus={() => setFocusedInput('email')}
                      onBlur={() => setFocusedInput(null)}
                    />
                  </View>
                </View>

                {/* Send Button */}
                <TouchableOpacity
                  style={[styles.primaryButton, isLoading && styles.disabledButton]}
                  onPress={handleForgotPassword}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Text style={styles.primaryButtonText}>Send Reset Link</Text>
                      <View style={styles.buttonArrow}>
                        <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                      </View>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.successIconContainer}>
                <Ionicons name="checkmark-circle" size={64} color="#10B981" />
              </View>
              <Text style={styles.successTitle}>Check Your Email!</Text>
              <Text style={styles.successMessage}>
                We've sent a password reset link to {email}. Please check your email and follow the instructions.
              </Text>
              <Text style={styles.expiryText}>
                The reset link will expire in 1 hour.
              </Text>

              {!showTokenInput ? (
                <View style={styles.buttonGroup}>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => setShowTokenInput(true)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.primaryButtonText}>Have a Reset Token?</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={onBackToLogin}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.secondaryButtonText}>Back to Login</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.form}>
                  {/* Reset Token Input */}
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Reset Token</Text>
                    <View style={getInputStyle('token')}>
                      <View style={styles.inputIconContainer}>
                        <Ionicons 
                          name="key" 
                          size={18} 
                          color={focusedInput === 'token' ? '#08796B' : '#6B7280'}
                        />
                      </View>
                      <TextInput
                        style={styles.input}
                        value={resetToken}
                        onChangeText={setResetToken}
                        placeholder="Enter reset token from email"
                        placeholderTextColor="#6B7280"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!isLoading}
                        onFocus={() => setFocusedInput('token')}
                        onBlur={() => setFocusedInput(null)}
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.primaryButton, (!resetToken.trim()) && styles.disabledButton]}
                    onPress={() => {
                      if (onSwitchToResetPassword && resetToken.trim()) {
                        onSwitchToResetPassword(email, resetToken.trim());
                      }
                    }}
                    disabled={!resetToken.trim()}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.primaryButtonText}>Continue</Text>
                    <View style={styles.buttonArrow}>
                      <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => setShowTokenInput(false)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.secondaryButtonText}>Back</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    backgroundColor: '#F4F7F5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 60,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  scrollContentKeyboard: {
    justifyContent: 'flex-start',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#08796B',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 64,
    height: 64,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E1E9E5',
    alignItems: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    shadowColor: '#18352D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 3,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EAF4F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#102820',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64736D',
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#35443F',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAF8',
    borderWidth: 2,
    borderColor: '#E1E9E5',
    borderRadius: 16,
    paddingHorizontal: 4,
  },
  inputWrapperFocused: {
    borderColor: '#08796B',
    backgroundColor: 'rgba(8, 121, 107, 0.05)',
  },
  inputIconContainer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#102820',
    paddingVertical: 14,
  },
  primaryButton: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#08796B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 10,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#F7FAF8',
    borderWidth: 1,
    borderColor: '#E1E9E5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#52625C',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonGroup: {
    width: '100%',
    marginTop: 24,
  },
  successIconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 14,
    color: '#64736D',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  expiryText: {
    fontSize: 13,
    color: '#64736D',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
