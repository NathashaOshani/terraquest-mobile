import { useLocalSearchParams } from 'expo-router';

import { CountryDetailsScreen } from '@/features/countries/CountryDetailsScreen';

export default function CountryDetailsRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();

  return <CountryDetailsScreen rawId={id} />;
}
