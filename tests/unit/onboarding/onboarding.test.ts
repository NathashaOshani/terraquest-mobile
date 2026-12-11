import {
  completeOnboardingPreference,
  hydrateOnboardingPreference,
  selectHasCompletedOnboarding,
  selectIsOnboardingHydrated,
} from '@/features/onboarding/onboardingSlice';
import {
  createOnboardingPersistence,
  getOnboardingStorageKey,
} from '@/services/storage/onboardingPersistence';
import { createAppStore } from '@/store/store';
import { createInMemoryKeyValueStore } from '../../mocks/inMemoryKeyValueStore';

describe('Onboarding preference & persistence', () => {
  it('handles missing, valid, invalid persisted data, and simulated restart cleanly', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createOnboardingPersistence(kv.store);

    expect(await persistence.loadOnboardingCompleted()).toEqual({ ok: true, data: false });

    await persistence.saveOnboardingCompleted(true);
    expect(await persistence.loadOnboardingCompleted()).toEqual({ ok: true, data: true });

    kv.data.set(getOnboardingStorageKey(), JSON.stringify({ version: 1, completed: 'yes' }));
    const invalidRes = await persistence.loadOnboardingCompleted();
    expect(invalidRes.ok).toBe(false);

    kv.failNextRead('Disk error');
    expect((await persistence.loadOnboardingCompleted()).ok).toBe(false);
  });

  it('hydrates initial onboarding state and persists completion across simulated restarts', async () => {
    const firstStore = createAppStore();
    expect(selectIsOnboardingHydrated(firstStore.getState())).toBe(false);
    await hydrateOnboardingPreference(firstStore.dispatch);
    expect(selectIsOnboardingHydrated(firstStore.getState())).toBe(true);
    expect(selectHasCompletedOnboarding(firstStore.getState())).toBe(false);

    await completeOnboardingPreference(firstStore.dispatch);
    expect(selectHasCompletedOnboarding(firstStore.getState())).toBe(true);

    // Simulated restart reads persisted preference from mocked AsyncStorage
    const secondStore = createAppStore();
    await hydrateOnboardingPreference(secondStore.dispatch);
    expect(selectHasCompletedOnboarding(secondStore.getState())).toBe(true);
  });
});
