import { getIcon } from './iconRegistry';

/** The Bible-mode icons are drawn in the text color, so they show on light and dark themes alike. */
const themed = (svg: string) => svg.replace(/fill="white"/g, 'fill="currentColor"');

export function openBibleSvg(size = 22): string {
    return themed(getIcon('open-bible-mode', size));
}

export function researchBibleSvg(size = 22): string {
    return themed(getIcon('research-bible-mode', size));
}

export function scrollSvg(size = 64): string {
    return getIcon('open-scroll', size);
}
