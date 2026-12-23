const mockStorageData = new Map<string, string>();
let mockFailNextRunningWrite = false;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockStorageData.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      if (mockFailNextRunningWrite && key === 'timer:running') {
        mockFailNextRunningWrite = false;
        return Promise.reject(new Error('Simulated storage failure'));
      }
      mockStorageData.set(key, value);
      return Promise.resolve();
    }),
  },
}));

import { getDailyLog, startTimer, stopTimer } from './timerStorage';

function todayKey(): string {
  const date = new Date();
  return `timer:log:habit:${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

describe('timer persistence', () => {
  beforeEach(() => {
    mockStorageData.clear();
    mockFailNextRunningWrite = false;
  });

  test('recovers a stop if the app closes after the session log is saved', async () => {
    const now = jest.spyOn(Date, 'now').mockReturnValue(10_000);
    await startTimer('habit');
    now.mockReturnValue(13_000);
    mockFailNextRunningWrite = true;

    await expect(stopTimer('habit')).rejects.toThrow('Simulated storage failure');
    expect(await getDailyLog('habit', todayKey().slice('timer:log:habit:'.length))).toEqual({
      elapsed: 3_000,
      sessions: [{ start: 10_000, end: 13_000 }],
    });

    now.mockReturnValue(15_000);
    await expect(stopTimer('habit')).resolves.toBe(3_000);
    expect(await getDailyLog('habit', todayKey().slice('timer:log:habit:'.length))).toEqual({
      elapsed: 3_000,
      sessions: [{ start: 10_000, end: 13_000 }],
    });
    expect(mockStorageData.get('timer:running')).toBe('{}');
    now.mockRestore();
  });

  test('does not replace unreadable timer history with an empty log', async () => {
    await startTimer('habit');
    mockStorageData.set(todayKey(), '{invalid json');

    await expect(stopTimer('habit')).rejects.toThrow();
    expect(mockStorageData.get(todayKey())).toBe('{invalid json');
    expect(mockStorageData.get('timer:running')).toContain('"habit"');
  });
});
