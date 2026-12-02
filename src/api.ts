import Decimal from 'decimal.js'

export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '')
const TOKEN_KEY = 'innova.token'

export class ApiError extends Error {
  status: number
  rows?: { fila: number; error: string }[]
  constructor(status: number, message: string, rows?: { fila: number; error: string }[]) {
    super(message); this.status = status; this.rows = rows
  }
}

export const storedToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token: string | null) => token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  const token = storedToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, { ...options, headers })
  if (response.status === 401 && token) window.dispatchEvent(new Event('innova:unauthorized'))
  if (response.status === 204) return undefined as T
  const type = response.headers.get('content-type') || ''
  if (!response.ok) {
    let data: any = {}
    try { data = type.includes('json') ? await response.json() : { detail: await response.text() } } catch { /* empty error body */ }
    const message = typeof data.detail === 'string' ? data.detail : Array.isArray(data.detail) ? data.detail.map((item:any)=>item.msg||JSON.stringify(item)).join('; ') : `Error ${response.status}`
    throw new ApiError(response.status, message, data.errores)
  }
  if (type.includes('application/json')) return response.json() as Promise<T>
  return response as T
}

export const get = <T = any>(path: string) => api<T>(path)
export const post = <T = any>(path: string, body?: unknown) => api<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })
export const put = <T = any>(path: string, body: unknown) => api<T>(path, { method: 'PUT', body: JSON.stringify(body) })
export const patch = <T = any>(path: string, body: unknown) => api<T>(path, { method: 'PATCH', body: JSON.stringify(body) })
export const del = <T = any>(path: string) => api<T>(path, { method: 'DELETE' })
export const upload = <T = any>(path: string, file: File, extra: Record<string,string> = {}) => { const data=new FormData();data.append('archivo',file);for(const [key,value] of Object.entries(extra))data.append(key,value);return api<T>(path,{method:'POST',body:data}) }

export async function download(path: string, filename?: string) {
  const response = await api<Response>(path)
  const blob = await response.blob()
  const disposition = response.headers.get('content-disposition') || ''
  const name = filename || disposition.match(/filename="?([^";]+)"?/i)?.[1] || 'descarga'
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = href; a.download = name; a.click()
  URL.revokeObjectURL(href)
}

export const money = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '—'
  try { const [whole, fraction] = new Decimal(String(value)).toFixed(2).split('.'); return `S/ ${new Intl.NumberFormat('es-PE').format(BigInt(whole))}.${fraction}` } catch { return String(value) }
}
export const dateText = (value: unknown) => value ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium' }).format(new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? `${value}T12:00:00` : String(value))) : '—'
export const todayISO = () => { const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10) }
