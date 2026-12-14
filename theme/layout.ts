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
  return gutterFor(useWindowDimensions().width);
}

/** The page margin for a container of the given width (for sheets, which are narrower than the window). */
export function gutterFor(width: number): number {
  return Math.max(space.gutter, Math.round((width - MAX_CONTENT_WIDTH) / 2));
}
