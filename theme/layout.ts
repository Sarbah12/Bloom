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
  return Math.max(space.gutter, Math.round((width - MAX_CONTENT_WIDTH) / 2));
}
