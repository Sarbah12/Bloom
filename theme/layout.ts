import { useWindowDimensions } from 'react-native';

import { space } from './tokens';

/** The widest a page's content gets, so lines stay readable on iPad and other wide windows. */
export const MAX_CONTENT_WIDTH = 640;

/**
 * Horizontal page margin for the current window. On phones it is the usual
 * gutter; on wider windows (iPad, a resized window, an unfolded phone) it
 * grows so the content sits in a centred column of MAX_CONTENT_WIDTH.
 * It follows the window, not the screen, so it adapts to Split View and
 * Stage Manager as the window is resized.
 */
export function usePageGutter(): number {
  const { width } = useWindowDimensions();
  return gutterFor(width, useWideLayout());
}

/** Below this width a window is never treated as wide. */
const WIDE_MIN_WIDTH = 1000;
/** Share of a wide window the content column uses, and its cap. */
const WIDE_SHARE = 0.8;
export const MAX_WIDE_CONTENT_WIDTH = 1120;

/**
 * A wide layout: a landscape window at least 1000 pt across, such as an iPad
 * held sideways. The column then widens to about 80% of the window and Home
 * puts some cards side by side. Upright iPads and phones are never wide.
 */
export function useWideLayout(): boolean {
  const { width, height } = useWindowDimensions();
  return width >= WIDE_MIN_WIDTH && width > height;
}

/**
 * The page margin for a container of the given width. `wide` widens the
 * column; a container narrower than WIDE_MIN_WIDTH (a sheet) stays narrow.
 */
export function gutterFor(width: number, wide = false): number {
  const column = wide && width >= WIDE_MIN_WIDTH ? Math.min(Math.round(width * WIDE_SHARE), MAX_WIDE_CONTENT_WIDTH) : MAX_CONTENT_WIDTH;
  return Math.max(space.gutter, Math.round((width - column) / 2));
}
