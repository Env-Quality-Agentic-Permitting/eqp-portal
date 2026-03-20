import { EQP_API_URL } from '$env/static/private';

export class ApiError extends Error {
  code: string;
  status: number;
  requestId: string;
  details?: unknown;

  constructor(
    code: string,
    message: string,
    status: number,
    requestId: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.requestId = requestId;
    this.details = details;
  }
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, options);
  const result = await response.json();

  if (!response.ok || result.error) {
    throw new ApiError(
      result.error?.code ?? 'unknown',
      result.error?.message ?? 'Unknown error',
      response.status,
      result.meta?.request_id ?? '',
      result.error?.details,
    );
  }

  return result.data as T;
}

export function createApiClient(accessToken: string) {
  const headers = (extra?: Record<string, string>) => ({
    Authorization: `Bearer ${accessToken}`,
    ...extra,
  });

  return {
    async get<T>(path: string): Promise<T> {
      return apiRequest<T>(`${EQP_API_URL}${path}`, {
        headers: headers(),
      });
    },
    async post<T>(path: string, body: unknown): Promise<T> {
      return apiRequest<T>(`${EQP_API_URL}${path}`, {
        method: 'POST',
        headers: headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(body),
      });
    },
    async patch<T>(path: string, body: unknown): Promise<T> {
      return apiRequest<T>(`${EQP_API_URL}${path}`, {
        method: 'PATCH',
        headers: headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(body),
      });
    },
  };
}
