import { getToday } from '../../lib/dateHelper';
import React, { useState } from 'react';
import { View, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '../Themed';
import { useTheme } from '../../lib/themeContext';
import Theme from '../../lib/theme';
import { CreateHabitData, CustomFrequency } from '../../lib/habitsApi';
import { CATEGORIES, FREQUENCIES } from '../../lib/habitUtils';
import { Ionicons } from '@expo/vector-icons';

export type HabitFormProps = {
  onCancel: () => void;
  onSubmit: (habitData: CreateHabitData) => void;
  initial?: CreateHabitData;
  inline?: boolean;
  hideTitle?: boolean;
};

const categoryOptions = CATEGORIES;
const frequencies = FREQUENCIES;
const starters = [
  { name: 'Morning walk', goal: '20 minutes', category: 'Health' },
  { name: 'Read a book', goal: '10 pages', category: 'Learning' },
  { name: 'Focus session', goal: '25 minutes', category: 'Work' },
  { name: 'Evening journal', goal: '3 sentences', category: 'Lifestyle' },
] as const;

export default function HabitForm({ initial, onCancel, onSubmit, inline = false, hideTitle = false }: HabitFormProps) {
  const { colors, isDark } = useTheme();
  const [formData, setFormData] = useState<CreateHabitData>(initial ?? {
    name: '',
    description: '',
    goal: '',
    frequency: 'daily',
    category: 'Health',
    startDate: getToday(),
  });

  const [saving, setSaving] = useState(false);
  const handleSubmit = async () => {
    if (formData.name.trim()) {
      const submitData = {
        ...formData,
        name: formData.name.trim(),
        description: formData.description?.trim() || '',
        goal: formData.goal?.trim() || '',
      };
      setSaving(true);
      try { await onSubmit(submitData); } finally { setSaving(false); }
    }
  };

  const isFormValid = !saving && formData.name.trim() && formData.category;

  const sectionLabelBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';

  const content = (
    <View style={styles.wrapper}>
      <ScrollView
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {!initial && !formData.name && <ScrollView horizontal keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.categoryScroll, { marginBottom: 16 }]}>
          {starters.map(item => <Pressable key={item.name}
            onPress={() => setFormData(prev => ({ ...prev, ...item }))}
            style={[styles.chip, { backgroundColor: colors.background.tertiary }]}>
            <ThemedText size="sm">{item.name}</ThemedText>
          </Pressable>)}
        </ScrollView>}
        <TextInput
          style={[
            styles.titleInput,
            { color: colors.text.primary }
          ]}
          maxLength={100} placeholder="Name your habit"
          placeholderTextColor={colors.text.tertiary}
          value={formData.name}
          onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
          autoFocus
          returnKeyType="next"
        />

        {/* Goal */}
        <TextInput
          style={[
            styles.goalInput,
            {
              color: colors.text.secondary,
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            }
          ]}
          maxLength={150} placeholder="Goal (e.g. 10 mins, 5 pages) - Optional"
          placeholderTextColor={colors.text.tertiary}
          value={formData.goal}
          onChangeText={(text) => setFormData(prev => ({ ...prev, goal: text }))}
          returnKeyType="done"
        />

        <TextInput multiline maxLength={200} placeholder="When and where will you do it?"
          placeholderTextColor={colors.text.tertiary} value={formData.description}
          style={[styles.goalInput, {color: colors.text.primary, borderColor: colors.border.light}]}
          onChangeText={description => setFormData(prev => ({...prev, description}))} />
        {/* Category - Scrolling Pills */}
        <View style={styles.section}>
          <View style={[styles.sectionLabelRow, { backgroundColor: sectionLabelBg }]}>
            <Ionicons name="grid-outline" size={14} color={colors.text.tertiary} />
            <ThemedText
              variant="tertiary"
              size="xs"
              weight="bold"
              style={styles.sectionLabelText}
            >
              CATEGORY
            </ThemedText>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {categoryOptions.map((opt) => {
              const isSelected = formData.category === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected
                        ? colors.brand.primary
                        : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                      borderWidth: 1,
                      borderColor: isSelected
                        ? colors.brand.primary
                        : isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, category: opt.value }))}
                >
                  <Ionicons
                    name={opt.icon as any}
                    size={16}
                    color={isSelected ? '#FFFFFF' : opt.color}
                  />
                  <ThemedText
                    size="sm"
                    weight={isSelected ? 'semibold' : 'medium'}
                    style={{ color: isSelected ? '#FFFFFF' : colors.text.secondary, marginLeft: 6 }}
                  >
                    {opt.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Frequency */}
        <View style={styles.section}>
          <View style={[styles.sectionLabelRow, { backgroundColor: sectionLabelBg }]}>
            <Ionicons name="repeat-outline" size={14} color={colors.text.tertiary} />
            <ThemedText
              variant="tertiary"
              size="xs"
              weight="bold"
              style={styles.sectionLabelText}
            >
              FREQUENCY
            </ThemedText>
          </View>
          <View style={[
            styles.frequencyContainer,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
            }
          ]}>
            {frequencies.map((freq) => {
              const isSelected = formData.frequency === freq.value;
              return (
                <Pressable
                  key={freq.value}
                  style={[
                    styles.frequencyButton,
                    isSelected && {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.08,
                      shadowRadius: 3,
                      elevation: 2,
                    },
                  ]}
                  onPress={() => setFormData(prev => ({
                    ...prev, frequency: freq.value,
                    customFrequency: freq.value === 'custom'
                      ? prev.customFrequency ?? { type: 'every_x_days', value: 2 } : undefined,
                  }))}
                >
                  <ThemedText
                    size="sm"
                    weight={isSelected ? 'bold' : 'medium'}
                    style={{ color: isSelected ? colors.text.primary : colors.text.tertiary }}
                  >
                    {freq.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          {formData.frequency === 'custom' && <View style={[styles.categoryScroll, { marginTop: 12 }]}>
            <ThemedText size="sm">Repeat every {formData.customFrequency?.value} days from the start date</ThemedText>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[2, 3, 4, 5, 10, 14].map(value => <Pressable key={value}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 10,
                  backgroundColor: formData.customFrequency?.value === value ? colors.brand.primary : colors.background.tertiary }}
                onPress={() => setFormData(prev => ({ ...prev, customFrequency: { type: 'every_x_days', value } }))}>
                <ThemedText style={{ color: formData.customFrequency?.value === value ? '#fff' : colors.text.primary }}>{value}</ThemedText>
              </Pressable>)}
            </View>
          </View>}
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View style={[styles.actions, { borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }]}>
        <Pressable
          onPress={onCancel}
          style={styles.cancelButton}
        >
          <ThemedText variant="secondary" size="base" weight="medium">Cancel</ThemedText>
        </Pressable>
        <Pressable
          onPress={handleSubmit}
          disabled={!isFormValid}
          style={[
            styles.submitButton,
            { backgroundColor: isFormValid ? colors.brand.primary : colors.brand.primary + '40' }
          ]}
        >
          <Ionicons name="checkmark" size={20} color="#FFFFFF" />
          <ThemedText style={{ color: '#FFFFFF', marginLeft: 6 }} size="base" weight="semibold">
            {saving ? 'Saving…' : initial ? 'Save changes' : 'Add habit'}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );

  return content;
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingTop: Theme.spacing.lg,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: 'bold',
    paddingHorizontal: Theme.spacing.xl,
    marginBottom: Theme.spacing.sm,
  },
  goalInput: {
    fontSize: 15,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: 12,
    marginHorizontal: Theme.spacing.xl,
    marginBottom: Theme.spacing.xxl,
    borderRadius: 12,
    borderWidth: 1,
  },
  section: {
    marginBottom: Theme.spacing.xl,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginLeft: Theme.spacing.xl,
    marginBottom: Theme.spacing.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  sectionLabelText: {
    letterSpacing: 1.2,
  },
  categoryScroll: {
    paddingHorizontal: Theme.spacing.xl,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  frequencyContainer: {
    flexDirection: 'row',
    marginHorizontal: Theme.spacing.xl,
    borderRadius: 14,
    padding: 4,
  },
  frequencyButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  actions: {
    flexDirection: 'row',
    padding: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.xl,
    borderTopWidth: 1,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
