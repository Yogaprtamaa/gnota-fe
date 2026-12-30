/**
 * Resilient HTTP client ready for Laravel REST API (`/api/v1`) integration.
 * Includes timeout (AbortController), automatic retry with exponential backoff
 * for transient network/5xx errors, and user-friendly Indonesian error messages.
 */

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    options?: { code?: string; details?: Record<string, string[]> },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "signal"> {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
}

const DEFAULT_TIMEOUT_MS = 12_000;
const DEFAULT_RETRIES = 2;
const DEFAULT_RETRY_DELAY_MS = 500;

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

function defaultIndonesianMessage(status: number): string {
  if (status === 400 || status === 422) {
    return "Data yang dikirim tidak valid. Periksa kembali isian Anda.";
  }
  if (status === 401) {
    return "Sesi Anda telah berakhir. Silakan masuk kembali.";
  }
  if (status === 403) {
    return "Anda tidak memiliki izin untuk melakukan tindakan ini.";
  }
  if (status === 404) {
    return "Data yang diminta tidak ditemukan.";
  }
  if (status === 429) {
    return "Terlalu banyak permintaan. Coba lagi beberapa saat.";
  }
  return "Terjadi gangguan pada server. Silakan coba lagi beberapa saat.";
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetch<T>(
  url: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = DEFAULT_RETRIES,
    retryDelayMs = DEFAULT_RETRY_DELAY_MS,
    headers,
    ...rest
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...rest,
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...(rest.body ? { "Content-Type": "application/json" } : {}),
          ...headers,
        },
      });

      clearTimeout(timer);

      if (!response.ok) {
        let message = defaultIndonesianMessage(response.status);
        let details: Record<string, string[]> | undefined;
        let code: string | undefined;

        try {
          const payload = (await response.json()) as {
            message?: string;
            errors?: Record<string, string[]>;
            code?: string;
          };
          if (payload.message) message = payload.message;
          if (payload.errors) details = payload.errors;
          if (payload.code) code = payload.code;
        } catch {
          // Response body is not JSON; keep default Indonesian message
        }

        const apiError = new ApiError(message, response.status, {
          code,
          details,
        });

        if (isRetryableStatus(response.status) && attempt < retries) {
          lastError = apiError;
          await sleep(retryDelayMs * 2 ** attempt);
          continue;
        }

        throw apiError;
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return (await response.json()) as T;
    } catch (error) {
      clearTimeout(timer);

      if (error instanceof ApiError) {
        throw error;
      }

      const isAbort =
        error instanceof DOMException && error.name === "AbortError";
      lastError = new ApiError(
        isAbort
          ? "Permintaan melebihi batas waktu. Periksa koneksi internet Anda."
          : "Gagal terhubung ke server. Periksa koneksi internet Anda.",
        0,
        { code: isAbort ? "TIMEOUT" : "NETWORK_ERROR" },
      );

      if (attempt < retries) {
        await sleep(retryDelayMs * 2 ** attempt);
        continue;
      }

      throw lastError;
    }
  }

  throw lastError;
}
