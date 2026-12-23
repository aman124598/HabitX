module.exports = {
  testMatch: [
    '**/__tests__/**/*.(test|spec).(ts|tsx|js)',
    '**/*.(test|spec).(ts|tsx|js)'
  ],
  testPathIgnorePatterns: [
    'node_modules',
    '__tests__/mocks/',
    '__tests__/utils/',
    '__tests__/setup.ts',
    '__mocks__/'
  ],
  collectCoverageFrom: [
    '**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/coverage/**',
    '!**/node_modules/**',
    '!**/__tests__/**',
    '!babel.config.js',
    '!jest.config.js',
    '!metro.config.js',
    '!**/android/**',
    '!**/ios/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  moduleFileExtensions: [
    'ts',
    'tsx',
    'js',
    'jsx',
  ],
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|expo|@expo|react-native-vector-icons|react-native-svg|@react-navigation)/)',
  ],
  testEnvironment: 'node',
  testTimeout: 10000,
  clearMocks: true,
  restoreMocks: true,
};