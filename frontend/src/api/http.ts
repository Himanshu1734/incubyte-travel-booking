import type { ApiErrorPayload } from '../types/auth.ts';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly isNetworkError: boolean;

  constructor(status: number, code: string, message: string, isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isNetworkError = isNetworkError;
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  return configured && configured.trim().length > 0 ? configured.replace(/\/$/, '') : '/api';
}

export async function requestJson<T>(path: string, init: RequestInit): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the server. Please check your connection and try again.',
      true,
    );
  }

  let body: ApiErrorPayload | T | null = null;
  try {
    body = (await response.json()) as ApiErrorPayload | T;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorPayload = body as ApiErrorPayload | null;
    const code = errorPayload?.error?.code ?? 'REQUEST_FAILED';
    const message =
      errorPayload?.error?.message ?? `Request failed with status ${response.status}.`;
    throw new ApiError(response.status, code, message);
  }

  return body as T;
}
