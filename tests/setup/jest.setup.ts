import mockReact from 'react';

const mockAsyncStoreMap = new Map<string, string>();
const mockSecureStoreMap = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) =>
      mockAsyncStoreMap.has(key) ? (mockAsyncStoreMap.get(key) ?? null) : null,
    ),
    setItem: jest.fn(async (key: string, value: string) => {
      mockAsyncStoreMap.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockAsyncStoreMap.delete(key);
    }),
    clear: jest.fn(async () => {
      mockAsyncStoreMap.clear();
    }),
  },
}));

jest.mock('expo-secure-store', () => ({
  __esModule: true,
  isAvailableAsync: jest.fn(async () => true),
  getItemAsync: jest.fn(async (key: string) =>
    mockSecureStoreMap.has(key) ? (mockSecureStoreMap.get(key) ?? null) : null,
  ),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureStoreMap.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureStoreMap.delete(key);
  }),
}));

jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  return {
    Feather: ({ name, ...props }: { name: string }) =>
      mockReact.createElement(Text, { ...props, testID: `feather-${name}` }, name),
  };
});

jest.mock('expo-image', () => {
  const { View } = require('react-native');
  return {
    Image: (props: Record<string, unknown>) =>
      mockReact.createElement(View, { testID: 'expo-image', ...props }),
  };
});

beforeEach(() => {
  mockAsyncStoreMap.clear();
  mockSecureStoreMap.clear();
});
