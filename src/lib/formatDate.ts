/** Formats a YYYY-MM-DD date for display, e.g. 'December 12, 2026' */
export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
}
