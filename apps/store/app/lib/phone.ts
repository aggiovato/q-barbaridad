/** Cuban mobile numbers: eight digits starting with 5, optionally after +53. */
const CUBAN_MOBILE = /^(?:\+?53)?5\d{7}$/;

/** The phone as typed, without the spaces and dashes people use to group digits. */
export const normalizePhone = (phone: string) => phone.replace(/[\s-]/g, '');

export const isCubanMobile = (phone: string) => CUBAN_MOBILE.test(normalizePhone(phone));

/** Shows a Cuban mobile as «5123 4567» (and keeps anything else as typed). */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^53(?=5\d{7}$)/, '');
  return /^5\d{7}$/.test(digits) ? `${digits.slice(0, 4)} ${digits.slice(4)}` : phone;
}
