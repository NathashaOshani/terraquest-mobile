import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import type { CountryFlag } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useAppTheme } from '@/theme/useAppTheme';

export interface CountryFlagImageProps {
  flag: CountryFlag;
  code: CountryCode;
}

interface FlagImageInnerProps {
  candidates: readonly string[];
  alt: string;
  code: CountryCode;
}

function FlagImageInner({ candidates, alt, code }: FlagImageInnerProps) {
  const theme = useAppTheme();
  const [candidateIndex, setCandidateIndex] = useState(0);
  const activeUrl = candidates[candidateIndex] ?? null;

  if (!activeUrl) {
    return (
      <View style={[styles.fallback, { gap: theme.spacing.xxs }]}>
        <AppIcon name="globe" size="lg" color={theme.colors.textMuted} />
        <AppText variant="overline" tone="muted">
          {code}
        </AppText>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: activeUrl }}
      accessibilityLabel={alt}
      contentFit="contain"
      transition={120}
      style={styles.image}
      onError={() => setCandidateIndex((current) => current + 1)}
    />
  );
}

/**
 * Shared country flag renderer using expo-image with `contentFit="contain"`.
 * Prefers provider-supplied SVG (avoiding broken PNG thumbnails such as AFG
 * and keeping vector sharpness across aspect ratios), falls back to PNG, and
 * finally renders a neutral globe + ISO code placeholder if all sources fail.
 */
export function CountryFlagImage({ flag, code }: CountryFlagImageProps) {
  const candidates: string[] = [];
  if (flag.svgUrl) {
    candidates.push(flag.svgUrl);
  }
  if (flag.url && !candidates.includes(flag.url)) {
    candidates.push(flag.url);
  }
  const sourceKey = `${code}:${candidates.join('|')}`;

  return (
    <FlagImageInner
      key={sourceKey}
      candidates={candidates}
      alt={flag.alt}
      code={code}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
