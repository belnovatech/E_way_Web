/**
 * OpenAPI-aligned payload validators for client-side pre-flight checks.
 */
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const ZONE_CODE_REGEX = /^[A-Z]{2}-Z\d{2,3}$/;
export const ROLE_CODE_REGEX = /^ROLE_[A-Z0-9_]+$/;
export const UTR_REGEX = /^[A-Za-z0-9]{8,22}$/;
export const TIME_HH_MM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidGstin(value: string): boolean {
  return !value || GSTIN_REGEX.test(value.trim().toUpperCase());
}

export function isValidIfsc(value: string): boolean {
  return !value || IFSC_REGEX.test(value.trim().toUpperCase());
}

export function isValidZoneCode(value: string): boolean {
  return ZONE_CODE_REGEX.test(value.trim().toUpperCase());
}

export function isValidUtr(value: string): boolean {
  return UTR_REGEX.test(value.trim());
}

export function toNumericId(value: string | number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
