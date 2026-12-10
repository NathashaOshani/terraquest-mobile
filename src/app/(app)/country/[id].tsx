import { useLocalSearchParams } from 'expo-router';

import { CountryDetailsScreenShell } from '@/features/countries/CountryDetailsScreenShell';

export default function CountryDetailsRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();

  return <CountryDetailsScreenShell rawId={id} />;
}
