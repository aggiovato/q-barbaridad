import { TABS } from '../nav';

/**
 * Which way the next section slides in, by the tabs' order: forward when the tab is to the right
 * of the current one. Set on <html> before a navigation starts its view transition (index.css
 * reads it); the side panel and other links leave it unset, which fades.
 */
export function setNavDirection(from: string, to: string) {
  const index = (path: string) =>
    TABS.findIndex((tab) => path === tab.to || path.startsWith(`${tab.to}/`));
  const [a, b] = [index(from), index(to)];
  document.documentElement.dataset.nav =
    a === -1 || b === -1 || a === b ? '' : b > a ? 'forward' : 'back';
}
