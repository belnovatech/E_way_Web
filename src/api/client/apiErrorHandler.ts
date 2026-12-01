export interface FieldValidationError {
  field?: string;
  message: string;
}

export class ApiError extends Error {
  public status: number;
  public userMessage: string;
  public code?: string;
  public errors?: FieldValidationError[];

  constructor(
    status: number,
    message: string,
    userMessage?: string,
    code?: string,
    errors?: FieldValidationError[]
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.userMessage = userMessage || message || 'Something went wrong. Please try again.';
    this.code = code;
    this.errors = errors;
  }
}

/**
 * Extracts structured FastAPI / custom API error payloads into a normalized ApiError.
 */
export function buildApiError(status: number, data: unknown): ApiError {
  let rawMessage = 'The server returned an unexpected error.';
  let code: string | undefined;
  let fieldErrors: FieldValidationError[] | undefined;

  if (typeof data === 'object' && data !== null) {
    const obj = data as Record<string, unknown>;
    if (typeof obj.code === 'string') {
      code = obj.code;
    }
    if (typeof obj.message === 'string' && obj.message.trim()) {
      rawMessage = obj.message;
    } else if (typeof obj.detail === 'string' && obj.detail.trim()) {
      rawMessage = obj.detail;
    } else if (Array.isArray(obj.detail)) {
      fieldErrors = obj.detail.map((d) => {
        if (typeof d === 'object' && d !== null) {
          const item = d as Record<string, unknown>;
          const loc = Array.isArray(item.loc) ? item.loc.join('.') : undefined;
          return {
            field: loc,
            message: typeof item.msg === 'string' ? item.msg : 'Validation error',
          };
        }
        return { message: String(d) };
      });
      if (fieldErrors.length > 0) {
        rawMessage = fieldErrors.map((e) => (e.field ? `${e.field}: ${e.message}` : e.message)).join('; ');
      }
    }

    if (Array.isArray(obj.errors)) {
      fieldErrors = obj.errors.map((e) => {
        if (typeof e === 'object' && e !== null) {
          const item = e as Record<string, unknown>;
          return {
            field: typeof item.field === 'string' ? item.field : undefined,
            message: typeof item.message === 'string' ? item.message : 'Invalid field',
          };
        }
        return { message: String(e) };
      });
    }
  } else if (typeof data === 'string' && data.trim()) {
    rawMessage = data;
  }

  let friendlyMessage = rawMessage;
  if (status === 401) {
    friendlyMessage = rawMessage !== 'The server returned an unexpected error.'
      ? rawMessage
      : 'Your session has expired or credentials are invalid. Please sign in again.';
  } else if (status === 403) {
    friendlyMessage = rawMessage !== 'The server returned an unexpected error.'
      ? rawMessage
      : 'You do not have permission to perform this action.';
  } else if (status === 404) {
    friendlyMessage = rawMessage !== 'The server returned an unexpected error.'
      ? rawMessage
      : 'Requested record or endpoint was not found.';
  } else if (status >= 500) {
    friendlyMessage = rawMessage !== 'The server returned an unexpected error.'
      ? rawMessage
      : 'Our servers are experiencing a temporary issue. Please try again shortly.';
  }

  return new ApiError(status, rawMessage, friendlyMessage, code, fieldErrors);
}

/**
 * Safely converts ApiError / Error into a user-facing message without leaking traces.
 */
export function getUserFriendlyErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    return err.userMessage || err.message || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
