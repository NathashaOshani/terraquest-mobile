import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { formatAttributionLine } from '@/features/media/destinationMediaHelpers';
import type { DestinationPhoto } from '@/features/media/destinationMediaTypes';
import { DestinationImage } from '@/features/media/DestinationImage';
import { useAppTheme } from '@/theme/useAppTheme';

interface DestinationGalleryProps {
  photos: readonly DestinationPhoto[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

export function DestinationGallery({
  photos,
  selectedIndex,
  onSelectIndex,
}: DestinationGalleryProps) {
  const theme = useAppTheme();
  const [showCredits, setShowCredits] = useState(false);

  if (photos.length === 0) {
    return null;
  }

  const activePhoto = photos[selectedIndex] ?? photos[0];

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={styles.captionRow}>
        <View style={[styles.locationRow, { gap: theme.spacing.xs }]}>
          <AppIcon name="camera" size="xs" color={theme.colors.accentText} />
          <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
            {activePhoto.location}
          </AppText>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showCredits }}
          accessibilityLabel={showCredits ? 'Hide image credit' : 'Show image credit'}
          onPress={() => setShowCredits((prev) => !prev)}
          style={({ pressed }) => [
            styles.creditToggle,
            { opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <AppText variant="caption" tone="accent">
            {showCredits ? 'Hide credit' : 'Photo credit'}
          </AppText>
        </Pressable>
      </View>

      {showCredits ? (
        <View
          style={[
            styles.creditBox,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.sm,
              padding: theme.spacing.sm,
            },
          ]}
        >
          <AppText variant="caption" tone="secondary">
            {formatAttributionLine(activePhoto.attribution)}
          </AppText>
        </View>
      ) : null}

      {photos.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: theme.spacing.xs }}
        >
          {photos.map((photo, index) => {
            const isSelected = index === selectedIndex;
            return (
              <Pressable
                key={photo.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`View photo ${index + 1}: ${photo.location}`}
                onPress={() => onSelectIndex(index)}
                style={[
                  styles.thumbButton,
                  {
                    borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                    borderWidth: isSelected ? 2 : 1,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <DestinationImage photo={photo} height={56} borderRadius={theme.radius.xs} />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 160,
  },
  creditToggle: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  creditBox: {
    borderWidth: 1,
  },
  thumbButton: {
    width: 96,
    overflow: 'hidden',
  },
  flexShrink: {
    flexShrink: 1,
  },
});
