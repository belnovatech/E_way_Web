/**
 * Security utilities for VoltGrid EV
 * Protects against Open Redirects, sensitive data exposure, and URL tampering.
 */

/**
 * Validates that a redirect URL is strictly an internal relative path.
 * Defends against Open Redirect attacks (e.g. `//evil.com`, `https://evil.com`, `javascript:...`).
 *
 * @param rawUrl The unvalidated URL from query parameters
 * @param fallback The safe default internal route
 * @returns Safe sanitized internal path
 */
export function sanitizeRedirectUrl(rawUrl: string | null | undefined, fallback: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return fallback;
  }

  const trimmed = rawUrl.trim();

  // Must start with a single '/' and not '//' (protocol-relative) or '/\'
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }

  // Reject anything containing colon before query string (blocks schemes like javascript:, data:, http:)
  const pathWithoutQuery = trimmed.split('?')[0];
  if (pathWithoutQuery.includes(':')) {
    return fallback;
  }

  // Reject control characters, newlines, null bytes, or URL-encoded equivalents
  if (/[\r\n\t\0]/.test(trimmed) || /%0[0da]/i.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}

/**
 * Masks sensitive identifiers (phone number, card number, email) for display.
 */
export function maskPhoneNumber(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return phone;
  return digits.slice(0, 2) + '•••• ••' + digits.slice(-2);
}

export function maskEmail(email?: string | null): string {
  if (!email || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `*@${domain}`;
  return `${local[0]}•••${local[local.length - 1]}@${domain}`;
}
