type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestOptions = {
  method: HttpMethod
  path: string
  body?: unknown
  signal?: AbortSignal
}

export type ApiResponse<T> = {
  isSuccess: boolean
  message: string
  data: T
  errors: unknown
}

export type PaginatedResponse<T> = {
  items: T[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export type BinaryResponse = {
  blob: Blob
  filename: string
}

type BinaryRequestOptions = {
  method?: HttpMethod
  path: string
  body?: unknown
  signal?: AbortSignal
  accept?: string
  fallbackFilename: string
}

import { getAccessToken, clearAuth } from '../utils/authUtils'
import { scheduleAutoErrorToast, scheduleAutoSuccessToast } from '../ui/toastFeedback'

function isMutationFeedbackCandidate(method: HttpMethod, path: string): boolean {
  if (method === 'GET') return false
  const lower = path.toLowerCase()
  const excluded = [
    '/authenticate',
    '/auth/',
    '/rt/auth',
    '/login',
    '/logout',
    '/evaluate',
    '/preview',
    '/calculate',
    '/search',
    '/validate',
  ]
  return !excluded.some((fragment) => lower.includes(fragment))
}

function defaultSuccessLabelForMethod(method: HttpMethod): string {
  switch (method) {
    case 'POST':
      return 'Action completed successfully'
    case 'PUT':
    case 'PATCH':
      return 'Updated successfully'
    case 'DELETE':
      return 'Deleted successfully'
    default:
      return 'Operation completed'
  }
}

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  (import.meta.env.DEV ? '/api' : '/api')

function joinUrl(base: string, path: string) {
  const b = base.endsWith('/') ? base.slice(0, -1) : base
  const p = path.startsWith('/') ? path : `/${path}`
  return `${b}${p}`




}

export function unwrapApiResponse<T>(value: unknown): T {
  if (value && typeof value === 'object') {
    const v = value as any
    if ('isSuccess' in v || 'IsSuccess' in v) {
      const isSuccess = v.isSuccess ?? v.IsSuccess
      if (!isSuccess) {
        const msg = v.message || v.Message || 'Operation failed'
        const errors = v.errors || v.Errors
        const errorMsg = Array.isArray(errors) && errors.length > 0 
          ? `${msg}\n${errors.join('\n')}` 
          : msg
        throw new Error(errorMsg)
      }
    }
    if ('data' in v) {
      return v.data
    }
    if ('Data' in v) {
      return v.Data
    }
  }
  return value as T
}

export async function apiRequest<T>({ method, path, body, signal }: RequestOptions): Promise<T> {
  const url = joinUrl(API_BASE_URL, path)
  const token = getAccessToken()

  const publicPaths = ['/authenticate', '/auth/admin-login', '/rt/auth', '/login']
  const isPublic = publicPaths.some((p) => path.includes(p))

  if (!token && !isPublic) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('No access token found. Redirecting to login...')
  }

  console.log(`[API] ${method} ${url}`, body ?? '')

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  const trackFeedback = isMutationFeedbackCandidate(method, path)

  let res: Response
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
      signal,
    })
  } catch (networkErr: any) {
    if (trackFeedback && !signal?.aborted && networkErr?.name !== 'AbortError') {
      scheduleAutoErrorToast(networkErr, 'Network error. Please try again.', 'api')
    }
    throw networkErr
  }

  console.log(`[API] response ${res.status} from ${url}`)

  if (!res.ok) {
    if (res.status === 401 && !isPublic) {
      clearAuth()
      window.location.href = '/login'
    }

    const contentType = res.headers.get('content-type') ?? ''
    const errorPayload = contentType.includes('application/json')
      ? await res.json().catch(() => undefined)
      : await res.text().catch(() => undefined)

    let errorMessage = ''
    if (errorPayload && typeof errorPayload === 'object') {
      const ep = errorPayload as any
      if (typeof ep.title === 'string') {
        errorMessage = ep.title
      } else if (typeof ep.error === 'string') {
        errorMessage = ep.error
      } else if (typeof ep.message === 'string') {
        errorMessage = ep.message
      } else if (typeof ep.Message === 'string') {
        errorMessage = ep.Message
      }
      
      const rawErrors = ep.errors || ep.Errors
      if (Array.isArray(rawErrors) && rawErrors.length > 0) {
        errorMessage = errorMessage ? `${errorMessage}\n${rawErrors.join('\n')}` : rawErrors.join('\n')
      } else if (rawErrors && typeof rawErrors === 'object') {
        const fieldErrors = Object.entries(rawErrors).flatMap(([field, msgs]) => {
          if (Array.isArray(msgs)) return msgs.map((m) => `${field}: ${m}`)
          if (typeof msgs === 'string') return [`${field}: ${msgs}`]
          return []
        })
        if (fieldErrors.length > 0) {
          errorMessage = fieldErrors.join('\n')
        }
      }
    }

    const message =
      typeof errorPayload === 'string' && errorPayload.length > 0
        ? errorPayload
        : errorMessage
          ? errorMessage
          : `Request failed (${res.status})`
    if (trackFeedback && res.status !== 401 && !signal?.aborted) {
      scheduleAutoErrorToast(message, 'Operation failed', 'api')
    }
    throw new Error(message)
  }

  if (res.status === 204) {
    if (trackFeedback && !signal?.aborted) {
      scheduleAutoSuccessToast(defaultSuccessLabelForMethod(method), 'api')
    }
    return undefined as T
  }

  const text = await res.text()
  if (!text) {
    if (trackFeedback && !signal?.aborted) {
      scheduleAutoSuccessToast(defaultSuccessLabelForMethod(method), 'api')
    }
    return undefined as T
  }
  const parsed = JSON.parse(text) as T
  if (trackFeedback && !signal?.aborted && parsed && typeof parsed === 'object') {
    const p = parsed as any
    const isSuccess = p.isSuccess ?? p.IsSuccess
    if (isSuccess === false) {
      const errMsg = p.message || p.Message || 'Operation failed'
      scheduleAutoErrorToast(errMsg, 'Operation failed', 'api')
    } else {
      const msg =
        typeof (p.message ?? p.Message) === 'string' &&
        (p.message ?? p.Message).trim() &&
        (p.message ?? p.Message).trim().toLowerCase() !== 'success'
          ? (p.message ?? p.Message).trim()
          : defaultSuccessLabelForMethod(method)
      scheduleAutoSuccessToast(msg, 'api')
    }
  } else if (trackFeedback && !signal?.aborted) {
    scheduleAutoSuccessToast(defaultSuccessLabelForMethod(method), 'api')
  }
  return parsed
}

export async function apiRequestBinary({
  method = 'GET',
  path,
  body,
  signal,
  accept = 'application/octet-stream',
  fallbackFilename,
}: BinaryRequestOptions): Promise<BinaryResponse> {
  const url = joinUrl(API_BASE_URL, path)
  const token = getAccessToken()

  if (!token) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('No access token found. Redirecting to login...')
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const headers: Record<string, string> = {
    Accept: accept,
    Authorization: `Bearer ${token}`,
  }
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json'

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
    signal,
  })

  if (response.status === 401) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('Unauthorized. Redirecting to login...')
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? ''
    let message = `Export failed (HTTP ${response.status})`
    if (contentType.includes('application/json')) {
      const payload = await response.json().catch(() => undefined) as { message?: string; Message?: string } | undefined
      message = payload?.message || payload?.Message || message
    } else {
      message = (await response.text().catch(() => '')).trim() || message
    }
    throw new Error(message)
  }

  const disposition = response.headers.get('content-disposition') ?? ''
  const filenameMatch = disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i)
  const encodedFilename = filenameMatch?.[1]
  const filename = encodedFilename
    ? decodeURIComponent(encodedFilename)
    : filenameMatch?.[2]?.trim() || fallbackFilename

  return {
    blob: await response.blob(),
    filename,
  }
}
