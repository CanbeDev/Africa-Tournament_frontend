export type ValidationErrors = Record<string, string[] | string>;

export type AppErrorType = "network" | "validation" | "client" | "server" | "unknown";

export const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

const networkErrorMessages = new Set([
  "Failed to fetch",
  "Network request failed",
  "Load failed",
  "NetworkError when attempting to fetch resource.",
]);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const normalizeValidationErrors = (data: unknown): ValidationErrors | undefined => {
  if (!isObject(data)) {
    return undefined;
  }

  if (isObject(data.errors)) {
    return data.errors as ValidationErrors;
  }

  if (Array.isArray(data.errors)) {
    return data.errors.reduce<ValidationErrors>((acc, item) => {
      if (isObject(item) && typeof item.field === "string" && typeof item.message === "string") {
        const field = item.field;
        const existing = acc[field];
        if (Array.isArray(existing)) {
          existing.push(item.message);
        } else if (typeof existing === "string") {
          acc[field] = [existing, item.message];
        } else {
          acc[field] = [item.message];
        }
      }
      return acc;
    }, {});
  }

  if (isObject(data.data) && isObject(data.data.validationErrors)) {
    return data.data.validationErrors as ValidationErrors;
  }

  return undefined;
};

export class AppError extends Error {
  readonly success = false as const;
  readonly type: AppErrorType;
  readonly status?: number;
  readonly code?: string;
  readonly validationErrors?: ValidationErrors;
  readonly raw?: unknown;

  constructor(params: {
    message: string;
    type: AppErrorType;
    status?: number;
    code?: string;
    validationErrors?: ValidationErrors;
    raw?: unknown;
  }) {
    super(params.message);
    this.name = "AppError";
    this.type = params.type;
    this.status = params.status;
    this.code = params.code;
    this.validationErrors = params.validationErrors;
    this.raw = params.raw;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const extractErrorMessage = (error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string => {
  if (!error) {
    return fallback;
  }

  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  if (isObject(error)) {
    if (typeof error.message === "string" && error.message.trim()) {
      return error.message;
    }

    if (typeof error.error === "string" && error.error.trim()) {
      return error.error;
    }

    if (typeof error.detail === "string" && error.detail.trim()) {
      return error.detail;
    }
  }

  return fallback;
};

export const createNetworkError = (error: unknown): AppError => {
  const message = extractErrorMessage(error);
  const normalizedMessage = networkErrorMessages.has(message)
    ? "We are having trouble reaching the server. Check your connection and try again."
    : message;

  return new AppError({
    message: normalizedMessage,
    type: "network",
    code: "NETWORK_ERROR",
    raw: error,
  });
};

export const formatApiError = (params: {
  error: unknown;
  status?: number;
  defaultMessage?: string;
}): AppError => {
  const { error, status, defaultMessage = DEFAULT_ERROR_MESSAGE } = params;
  const message = extractErrorMessage(error, defaultMessage);
  const validationErrors = normalizeValidationErrors(error);

  let type: AppErrorType = "unknown";

  if (validationErrors && Object.keys(validationErrors).length > 0) {
    type = "validation";
  } else if (typeof status === "number") {
    if (status >= 500) {
      type = "server";
    } else if (status >= 400) {
      type = "client";
    }
  }

  const errorCode = isObject(error) && typeof error.code === "string" ? error.code : undefined;

  return new AppError({
    message,
    type,
    status,
    code: errorCode,
    validationErrors,
    raw: error,
  });
};

export const normalizeError = (error: unknown, context?: { status?: number; defaultMessage?: string }): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Response) {
    return formatApiError({ error: undefined, status: error.status, defaultMessage: context?.defaultMessage });
  }

  if (error instanceof Error && error.name === "TypeError") {
    return createNetworkError(error);
  }

  return formatApiError({
    error,
    status: context?.status,
    defaultMessage: context?.defaultMessage,
  });
};

export const getUserFacingMessage = (error: AppError | unknown, fallback = DEFAULT_ERROR_MESSAGE): string => {
  if (error instanceof AppError) {
    return error.message;
  }

  return extractErrorMessage(error, fallback);
};

