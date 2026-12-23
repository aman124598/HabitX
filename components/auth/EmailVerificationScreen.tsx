import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/themeContext';
import { useSignUp } from '@clerk/clerk-expo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface EmailVerificationScreenProps {
  userEmail?: string;
  onBackToLogin?: () => void;
  onVerified?: () => void;
}

export default function EmailVerificationScreen({
  userEmail = '',
  onBackToLogin,
  onVerified,
}: EmailVerificationScreenProps) {
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { signUp, setActive, isLoaded } = useSignUp();

  // email is passed as prop – no route needed for Clerk flow
  const email = userEmail;

  // No auto-verify needed: Clerk OTP must be entered by user

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const resendTimer = setInterval(() => {
      setResendCountdown((prev) => {
        if (prev <= 1) {
          setResendDisabled(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(resendTimer);
  }, []);

  const handleAutoVerify = async () => {
    // Not needed for Clerk flow
  };

  const handleVerifyEmail = async () => {
    if (!verificationCode.trim()) {
      Alert.alert('Error', 'Please enter your verification code');
      return;
    }
    if (!isLoaded || !signUp) return;
    try {
      setIsLoading(true);
      const result = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        setIsVerified(true);
        Alert.alert('Success', 'Email verified successfully!');
        if (onVerified) setTimeout(() => onVerified!(), 1000);
      } else {
        Alert.alert('Verification Error', 'Code is incorrect or expired. Please try again.');
      }
    } catch (error: any) {
      Alert.alert('Verification Error', error.errors?.[0]?.message || error.message || 'Failed to verify email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!isLoaded || !signUp) return;
    try {
      setIsLoading(true);
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setResendDisabled(true);
      setResendCountdown(60);
      Alert.alert('Success', 'Verification code sent! Check your inbox.');
    } catch (error: any) {
      Alert.alert('Error', error.errors?.[0]?.message || error.message || 'Failed to resend code');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getInputStyle = () => [
    styles.inputWrapper,
    focusedInput === 'token' && styles.inputWrapperFocused,
  ];

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      {/* Dark Background */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.background} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Button */}
        {onBackToLogin && !isVerified && (
          <TouchableOpacity 
            style={styles.backButton}
            onPress={onBackToLogin}
            disabled={isLoading}
          >
            <Ionicons name="arrow-back" size={24} color="#08796B" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        )}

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
          {isVerified ? (
            // Success State
            <View style={styles.content}>
              <View style={styles.successIconContainer}>
                <Ionicons name="checkmark-circle" size={64} color="#10B981" />
              </View>
              <Text style={styles.successTitle}>Email Verified!</Text>
              <Text style={styles.successMessage}>
                Your email has been verified successfully. You can now enjoy all features of HabitX!
              </Text>
              {onBackToLogin && (
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={onBackToLogin}
                  activeOpacity={0.8}
                >
                  <Text style={styles.primaryButtonText}>Continue</Text>
                  <View style={styles.buttonArrow}>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            // Verification Form
            <View style={styles.content}>
              <View style={styles.iconContainer}>
                <Ionicons name="mail-outline" size={48} color="#08796B" />
              </View>

              <Text style={styles.title}>Verify Your Email</Text>
              <Text style={styles.subtitle}>
                We've sent a verification link to{'\n'}
                <Text style={styles.email}>{email}</Text>
              </Text>

              <View style={styles.form}>
                {/* Token Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Verification Token</Text>
                  <View style={getInputStyle()}>
                    <View style={styles.inputIconContainer}>
                      <Ionicons 
                        name="key" 
                        size={18} 
                        color={focusedInput === 'token' ? '#08796B' : '#6B7280'}
                      />
                    </View>
                    <TextInput
                      style={styles.input}
                      value={verificationCode}
                      onChangeText={setVerificationCode}
                      placeholder="Enter verification token"
                      placeholderTextColor="#6B7280"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isLoading}
                      onFocus={() => setFocusedInput('token')}
                      onBlur={() => setFocusedInput(null)}
                    />
                  </View>
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                  style={[styles.primaryButton, isLoading && styles.disabledButton]}
                  onPress={handleVerifyEmail}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Text style={styles.primaryButtonText}>Verify Email</Text>
                      <View style={styles.buttonArrow}>
                        <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                      </View>
                    </>
                  )}
                </TouchableOpacity>

                {/* Resend Button */}
                <TouchableOpacity
                  style={[
                    styles.resendButton,
                    (resendDisabled || isLoading) && styles.disabledResendButton,
                  ]}
                  onPress={handleResendEmail}
                  disabled={resendDisabled || isLoading}
                  activeOpacity={0.7}
                >
                  <Ionicons name="mail-outline" size={16} color="#08796B" />
                  <Text style={styles.resendButtonText}>
                    {resendDisabled ? `Resend in ${resendCountdown}s` : 'Resend Email'}
                  </Text>
                </TouchableOpacity>

                {/* Time Remaining */}
                <Text style={styles.timeRemaining}>
                  Link expires in {formatTime(timeRemaining)}
                </Text>
              </View>
            </View>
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
    paddingBottom: 40,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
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
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    shadowColor: '#18352D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 3,
  },
  content: {
    alignItems: 'center',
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#102820',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64736D',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  email: {
    fontWeight: '700',
    color: '#08796B',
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
    width: '100%',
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
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#08796B',
    marginBottom: 16,
    gap: 8,
    backgroundColor: 'transparent',
  },
  resendButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#08796B',
  },
  disabledResendButton: {
    opacity: 0.5,
    borderColor: '#6B7280',
  },
  disabledButton: {
    opacity: 0.6,
  },
  timeRemaining: {
    fontSize: 13,
    color: '#64736D',
    textAlign: 'center',
    fontStyle: 'italic',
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
    marginBottom: 24,
  },
});
