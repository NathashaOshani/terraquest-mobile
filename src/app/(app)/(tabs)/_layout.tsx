import { Tabs } from 'expo-router';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { useAppTheme } from '@/theme/useAppTheme';

interface TabIconProps {
  name: FeatherIconName;
  color: ColorValue;
  focused: boolean;
}

function TabIcon({ name, color, focused }: TabIconProps) {
  const theme = useAppTheme();
  const resolvedColor =
    typeof color === 'string'
      ? color
      : focused
        ? theme.colors.primary
        : theme.colors.textMuted;

  return (
    <View
      style={[
        styles.iconPill,
        {
          borderRadius: theme.radius.pill,
          backgroundColor: focused ? theme.colors.primarySoft : 'transparent',
        },
      ]}
    >
      <AppIcon name={name} size="md" color={resolvedColor} />
    </View>
  );
}

export default function TabsLayout() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, theme.spacing.xs);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 60 + bottomPadding,
          paddingTop: theme.spacing.xxs + 2,
          paddingBottom: bottomPadding,
          elevation: 0,
        },
        tabBarItemStyle: {
          minHeight: theme.touchTargets.min,
          justifyContent: 'center',
        },
        tabBarIconStyle: {
          width: 48,
          height: 28,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarAccessibilityLabel: 'Discover countries tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="compass" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarAccessibilityLabel: 'Search countries tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="search" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          tabBarAccessibilityLabel: 'Favourite countries tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="heart" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarAccessibilityLabel: 'Profile and settings tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="user" color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 44,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
