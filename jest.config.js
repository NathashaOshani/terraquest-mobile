/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/jest.setup.ts'],
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|@reduxjs/toolkit|immer|react-redux|standard-navigation)',
  ],
  collectCoverageFrom: [
    'src/features/**/*.{ts,tsx}',
    'src/services/**/*.{ts,tsx}',
    'src/theme/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*Types.ts',
    '!src/features/media/destinationMediaManifest.ts',
    '!src/features/media/destinationMediaRegistry.ts',
    '!src/features/auth/authTypes.ts',
    '!src/features/countries/countryTypes.ts',
    '!src/features/favourites/favouritesTypes.ts',
    '!src/features/search/searchTypes.ts',
  ],
  coverageDirectory: '<rootDir>/coverage',
  coverageReporters: ['text', 'text-summary', 'lcov'],
  clearMocks: true,
};
