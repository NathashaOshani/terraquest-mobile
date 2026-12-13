import { tokenStorage as nativeTokenStorage } from '@/services/storage/tokenStorage.native';
import type { TokenStorageAdapter } from '@/services/storage/types';

/**
 * Default platform entry point for session token storage.
 *
 * - On Android and iOS, Metro resolves this file (backed by Expo SecureStore).
 * - On Web, Metro automatically resolves `tokenStorage.web.ts` (in-memory only),
 *   keeping `expo-secure-store` out of the web bundle.
 */
export const tokenStorage: TokenStorageAdapter = nativeTokenStorage;
