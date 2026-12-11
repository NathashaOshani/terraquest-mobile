import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { CountryFlagImage } from '@/features/countries/CountryFlagImage';
import type { CountryFlag } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import type { DestinationPhoto } from '@/features/media/destinationMediaTypes';
import { useAppTheme } from '@/theme/useAppTheme';

export interface DestinationImageProps {
  photo: DestinationPhoto | null;
  /**
   * Optional country flag fallback displayed cleanly when no verified photo
   * exists or if image loading fails. Never shows an unrelated photo.
   */
  fallbackFlag?: CountryFlag;
  fallbackCode?: CountryCode;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  showFlagBadge?: boolean;
}

interface PhotoInnerProps {
  photo: DestinationPhoto;
  fallbackFlag?: CountryFlag;
  fallbackCode?: CountryCode;
  showFlagBadge: boolean;
}

function PhotoInner({
  photo,
  fallbackFlag,
  fallbackCode,
  showFlagBadge,
}: PhotoInnerProps) {
  const theme = useAppTheme();
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    if (fallbackFlag && fallbackCode) {
      return (
        <View style={[styles.flagFallbackWrap, { padding: theme.spacing.sm }]}>
          <CountryFlagImage flag={fallbackFlag} code={fallbackCode} />
        </View>
      );
    }
    return <View style={[styles.emptyPlaceholder, { backgroundColor: theme.brand.primary }]} />;
  }

  return (
    <View style={styles.fill}>
      <Image
        source={photo.source}
        accessibilityLabel={photo.alt}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={160}
        style={styles.fill}
        onError={() => setHasError(true)}
      />
      {showFlagBadge && fallbackFlag && fallbackCode ? (
        <View
          style={[
            styles.flagBadge,
            {
              backgroundColor: 'rgba(16, 27, 25, 0.72)',
              borderColor: 'rgba(255, 255, 255, 0.28)',
              borderRadius: theme.radius.xs,
            },
          ]}
        >
          <CountryFlagImage flag={fallbackFlag} code={fallbackCode} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * Bounded destination photography renderer with explicit height, expo-image
 * memory-disk caching, key-based error-state reset, and graceful flag fallback.
 */
export function DestinationImage({
  photo,
  fallbackFlag,
  fallbackCode,
  height,
  borderRadius = 0,
  style,
  showFlagBadge = false,
}: DestinationImageProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.frame,
        {
          height,
          borderRadius,
          backgroundColor: theme.colors.surfaceSubtle,
        },
        style,
      ]}
    >
      {photo ? (
        <PhotoInner
          key={photo.id}
          photo={photo}
          fallbackFlag={fallbackFlag}
          fallbackCode={fallbackCode}
          showFlagBadge={showFlagBadge}
        />
      ) : fallbackFlag && fallbackCode ? (
        <View style={[styles.flagFallbackWrap, { padding: theme.spacing.sm }]}>
          <CountryFlagImage flag={fallbackFlag} code={fallbackCode} />
        </View>
      ) : (
        <View style={[styles.emptyPlaceholder, { backgroundColor: theme.brand.primary }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  flagFallbackWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPlaceholder: {
    width: '100%',
    height: '100%',
  },
  flagBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    width: 40,
    height: 28,
    padding: 2,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
