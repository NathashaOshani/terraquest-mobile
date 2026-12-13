import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';

import { createAppStore, store, type AppStore } from '@/store/store';

export interface StoreProviderProps {
  children: ReactNode;
}

/**
 * Reusable Redux Provider safe for both native runtimes and Expo Web SSR.
 *
 * On server-side web rendering (`window` undefined), each render creates an
 * isolated store instance so mutable state is never shared across requests.
 * On client/native runtimes, the shared application store singleton is used.
 */
export function StoreProvider({ children }: StoreProviderProps) {
  const [appStore] = useState<AppStore>(() => {
    const isServerRender = typeof window === 'undefined' && typeof document === 'undefined';
    return isServerRender ? createAppStore() : store;
  });

  return <Provider store={appStore}>{children}</Provider>;
}
