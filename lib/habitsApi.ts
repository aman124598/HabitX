import authService from './auth';
import { getApiUrl } from './config';

export type Frequency = 'daily' | 'weekly' | 'custom';
export type Category = 'Health' | 'Work' | 'Learning' | 'Lifestyle';

export interface CustomFrequency {
  type: 'times_per_week' | 'times_per_month' | 'every_x_days';
  value: number;
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  goal?: string;
  frequency: Frequency;
  customFrequency?: CustomFrequency;
  category: Category;
  startDate: string;
  streak: number;
  completionDates?: string[];
  notes?: { text: string; createdAt: string }[];
  lastCompletedOn?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  xp?: number;
  badges?: string[];
}

export interface CreateHabitData {
  name: string;
  description?: string;
  goal?: string;
  frequency?: Frequency;
  customFrequency?: CustomFrequency;
  category: Category;
  startDate: string;
}

export interface HabitResponse {
  success: boolean;
  data: Habit | Habit[];
  message?: string;
}

class HabitsService {
  async getHabits(): Promise<Habit[]> {
    const response = await authService.makeAuthenticatedRequest(getApiUrl('/habits'));
    if (!response.ok) throw new Error('Failed to fetch habits');
    const result = await response.json();
    if (!Array.isArray(result.data)) throw new Error('Invalid habit list');
    return result.data;
  }

  async createHabit(habitData: CreateHabitData): Promise<Habit> {
    const response = await authService.makeAuthenticatedRequest(getApiUrl('/habits'), {
      method: 'POST',
      body: JSON.stringify(habitData),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not create habit');
    return result.data;
  }

  async updateHabit(id: string, habitData: Partial<CreateHabitData>): Promise<Habit> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${id}`), {
        method: 'PUT',
        body: JSON.stringify(habitData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update habit');
      }

      const data: HabitResponse = await response.json();
      const updatedHabit = data.data as Habit;

      return updatedHabit;
    } catch (error) {
      console.error('Update habit error:', error);
      throw error;
    }
  }

  async deleteHabit(id: string): Promise<void> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${id}`), {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete habit');
      }

    } catch (error) {
      console.error('Delete habit error:', error);
      throw error;
    }
  }

  async toggleHabitCompletion(id: string): Promise<{ habit: Habit; xp?: { earned: number; total: number; level: number } }> {
    const response = await authService.makeAuthenticatedRequest(getApiUrl('/habits/' + id + '/toggle'), {
      method: 'POST',
      body: JSON.stringify({ timezoneOffset: new Date().getTimezoneOffset() }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not change completion');
    return { habit: result.data, xp: result.xp };
  }

  async clearAllHabits(): Promise<void> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl('/habits/clear'), {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to clear all habits');
      }
      
    } catch (error) {
      console.error('Clear all habits error:', error);
      throw error;
    }
  }

  async addNote(habitId: string, text: string): Promise<Habit> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${habitId}/notes`), {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add note');
      }
      const data: HabitResponse = await response.json();
      return data.data as Habit;
    } catch (error) {
      console.error('Add note error:', error);
      throw error;
    }
  }

  async addAttachment(habitId: string, attachment: { filename: string; url: string; mimeType?: string; size?: number; }): Promise<Habit> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${habitId}/attachments`), {
        method: 'POST',
        body: JSON.stringify(attachment),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add attachment');
      }
      const data: HabitResponse = await response.json();
      return data.data as Habit;
    } catch (error) {
      console.error('Add attachment error:', error);
      throw error;
    }
  }

  async exportHabits(format: 'csv' | 'json' = 'csv'): Promise<{ contentType: string; data: string } | Habit[]> {
    try {
      const url = getApiUrl(`/habits/export${format ? `?format=${format}` : ''}`);
      const response = await authService.makeAuthenticatedRequest(url);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to export habits');
      }
      if (format === 'csv') {
        const text = await response.text();
        return { contentType: 'text/csv', data: text };
      }
      const data: HabitResponse = await response.json();
      return data.data as Habit[];
    } catch (error) {
      console.error('Export habits error:', error);
      throw error;
    }
  }

  async importHabits(items: Habit[], replace = false): Promise<Habit[]> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(replace ? '/habits/restore' : '/habits/import'), {
        method: 'POST',
        body: JSON.stringify({ items }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to import habits');
      }
      const data: HabitResponse = await response.json();
      const habits = data.data as Habit[];

      return habits;
    } catch (error) {
      console.error('Import habits error:', error);
      throw error;
    }
  }

  async gamifyHabit(habitId: string, payload: { xp?: number; }): Promise<Habit> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${habitId}/gamify`), {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to gamify habit');
      }
      const data: HabitResponse = await response.json();
      return data.data as Habit;
    } catch (error) {
      console.error('Gamify habit error:', error);
      throw error;
    }
  }

  async shareHabit(habitId: string, userIds: string[]): Promise<Habit> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${habitId}/share`), {
        method: 'POST',
        body: JSON.stringify({ userIds }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to share habit');
      }
      const data: HabitResponse = await response.json();
      return data.data as Habit;
    } catch (error) {
      console.error('Share habit error:', error);
      throw error;
    }
  }

  async setReminders(habitId: string, reminders: { time: string; timezone?: string; enabled?: boolean }[]): Promise<Habit> {
    try {
      const response = await authService.makeAuthenticatedRequest(getApiUrl(`/habits/${habitId}/reminders`), {
        method: 'POST',
        body: JSON.stringify({ reminders }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to set reminders');
      }
      const data: HabitResponse = await response.json();
      return data.data as Habit;
    } catch (error) {
      console.error('Set reminders error:', error);
      throw error;
    }
  }
}

export const habitsService = new HabitsService();
export default habitsService;
