import Decimal from 'decimal.js'

export const money = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '—'
  try { const [whole, fraction] = new Decimal(String(value)).toFixed(2).split('.'); return `S/ ${new Intl.NumberFormat('es-PE').format(BigInt(whole))}.${fraction}` } catch { return String(value) }
}
export const dateText = (value: unknown) => value ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium' }).format(new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? `${value}T12:00:00` : String(value))) : '—'
export const dateTimeText = (value: unknown) => value ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(String(value))) : '—'
export const todayISO = () => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
