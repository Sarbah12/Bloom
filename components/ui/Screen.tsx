import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Dimensions,
  Keyboard,
  useWindowDimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gutterFor, useWideLayout } from '@/theme/layout';
import { useTheme } from '@/theme/theme';
import { MIN_TOUCH } from '@/theme/tokens';

import { BloomMark } from '@/components/brand/Brand';

import { TAB_BAR_CLEARANCE } from './TabBar';

import { Text } from './Text';

export interface ScreenProps {
  children: ReactNode;
  /** Large serif title at the top of the scroll content. */
  title?: string;
  /** Small uppercase line above the title. */
  eyebrow?: string;
  subtitle?: string;
  /** Shows a compact bar with a back (or close) button. */
  nav?: 'back' | 'close';
  /** Overrides what the back/close button does (default: router back). */
  onBack?: () => void;
  navTitle?: string;
  /** Rendered on the right of the nav bar. */
  navRight?: ReactNode;
  /** Pinned to the bottom (e.g. a primary action). */
  footer?: ReactNode;
  scroll?: boolean;
  /** Leaves room for the floating tab bar. */
  withTabBar?: boolean;
  /** On tab screens, lets the first card overlap the pink header. */
  overlap?: boolean;
  /** Replaces the default title block, e.g. a greeting row with an avatar. */
  header?: ReactNode;
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps'];
  testID?: string;
}

/** How far the pink header reaches above the page. */
const OVERSCROLL = 400;

export function Screen({
  children,
  title,
  eyebrow,
  subtitle,
  nav,
  onBack,
  navTitle,
  navRight,
  footer,
  scroll = true,
  withTabBar,
  overlap,
  header,
  keyboardShouldPersistTaps = 'handled',
  testID,
}: ScreenProps) {
  const { colors, radii, space, elevation, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  // Measure the screen's own width: a sheet on iPad is narrower than the window.
  const windowWidth = useWindowDimensions().width;
  const [width, setWidth] = useState<number | null>(null);
  const wide = useWideLayout();
  const gutter = gutterFor(width ?? windowWidth, wide);
  const [keyboardUp, setKeyboardUp] = useState(false);
  // Lift the content by the keyboard's height above the bottom of the
  // display. Every screen, sheets included, reaches the bottom of the display.
  // (React Native's KeyboardAvoidingView measures the screen relative to its
  // sheet, not the display, so in a modal sheet it fell short by the sheet's
  // top offset and the keyboard covered the footer.)
  const [keyboardPad, setKeyboardPad] = useState(0);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      setKeyboardUp(true);
      if (Platform.OS === 'ios') {
        setKeyboardPad(Math.max(0, Math.round(Dimensions.get('screen').height - e.endCoordinates.screenY)));
      } else if (Platform.OS === 'android') {
        // Edge-to-edge (Expo SDK 54) means adjustResize no longer shrinks the
        // window, so the keyboard would cover the footer: lift by its height.
        // The reported height can leave out the keyboard's suggestion strip;
        // the distance from its top edge to the bottom of the screen doesn't.
        const fromTop = Dimensions.get('screen').height - e.endCoordinates.screenY;
        setKeyboardPad(Math.max(0, Math.round(Math.max(e.endCoordinates.height, fromTop))));
      }
    });
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => {
      setKeyboardUp(false);
      setKeyboardPad(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const heading =
    title || eyebrow ? (
      <View style={{ marginBottom: space.xxl, marginTop: nav ? space.sm : space.lg }}>
        {eyebrow ? (
          <Text variant="eyebrow" tone="muted" style={{ marginBottom: space.sm }}>
            {eyebrow}
          </Text>
        ) : null}
        {title ? (
          <Text variant="display" heading>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text variant="body" tone="muted" style={{ marginTop: space.sm }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    ) : null;

  const body = (
    <>
      {withTabBar ? (
        // Tab screens open on a pink panel. The extra height above it fills
        // the space when the page is pulled down past its top.
        <View
          style={{
            marginHorizontal: -gutter,
            paddingHorizontal: gutter,
            marginTop: -OVERSCROLL,
            paddingTop: OVERSCROLL + (header ? space.lg : 0),
            paddingBottom: overlap ? space.huge : space.xs,
            marginBottom: overlap ? -(space.huge - space.xs) : space.xl,
            backgroundColor: colors.tintStart,
            borderBottomLeftRadius: radii.xl,
            borderBottomRightRadius: radii.xl,
            overflow: 'hidden',
          }}
        >
          {header ? null : (
            <View pointerEvents="none" style={[styles.petals, { bottom: overlap ? space.xxxl + space.sm : 0 }]} accessibilityElementsHidden>
              <BloomMark size={84} color={colors.pinks[0]} leafColor={colors.pinks[1]} />
            </View>
          )}
          {header ? <View style={{ marginBottom: space.xl }}>{header}</View> : <View style={styles.besidePetals}>{heading}</View>}
        </View>
      ) : header ? (
        <View style={{ marginTop: space.lg, marginBottom: space.xl }}>{header}</View>
      ) : (
        heading
      )}
      {children}
    </>
  );

  return (
    <View
      testID={testID}
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
      style={[
        styles.root,
        { backgroundColor: colors.background, paddingTop: nav === 'close' && Platform.OS === 'ios' ? space.md : insets.top },
      ]}
    >
      {withTabBar ? <View style={[styles.statusBand, { height: insets.top, backgroundColor: colors.tintStart }]} /> : null}
      {nav ? (
        <View style={[styles.nav, { paddingHorizontal: Math.max(space.md, gutter - space.sm), paddingTop: space.xs }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={nav === 'close' ? 'Close' : 'Back'}
            onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
            hitSlop={4}
            style={styles.navButton}
          >
            <View
              style={[
                styles.navCircle,
                {
                  backgroundColor: colors.surface,
                  shadowColor: colors.shadow,
                  borderWidth: scheme === 'dark' ? 1 : 0,
                  borderColor: colors.border,
                  ...elevation.card,
                },
              ]}
            >
              <Feather name={nav === 'close' ? 'x' : 'chevron-left'} size={22} color={colors.ink} />
            </View>
          </Pressable>
          <Text variant="headline" numberOfLines={1} style={styles.navTitle} heading={!!navTitle && !title}>
            {navTitle ?? ''}
          </Text>
          <View style={styles.navButton}>{navRight}</View>
        </View>
      ) : null}
      <View style={[styles.root, { paddingBottom: keyboardPad }]}>
        {scroll ? (
          <ScrollView
            style={styles.root}
            keyboardShouldPersistTaps={keyboardShouldPersistTaps}
            contentContainerStyle={{
              paddingHorizontal: gutter,
              paddingBottom: footer ? space.xxl : insets.bottom + (withTabBar ? TAB_BAR_CLEARANCE : space.huge),
            }}
          >
            {body}
          </ScrollView>
        ) : (
          <View style={[styles.root, { paddingHorizontal: gutter }]}>{body}</View>
        )}
        {footer ? (
          <View
            style={{
              paddingHorizontal: gutter,
              paddingTop: space.md,
              paddingBottom: keyboardUp ? space.md : insets.bottom + space.lg,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: colors.border,
              backgroundColor: colors.background,
            }}
          >
            {footer}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  statusBand: { position: 'absolute', top: 0, left: 0, right: 0 },
  besidePetals: { paddingRight: 72 },
  petals: { position: 'absolute', right: -6, opacity: 0.7 },
  nav: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH },
  navButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  navCircle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  navTitle: { flex: 1, textAlign: 'center' },
});
