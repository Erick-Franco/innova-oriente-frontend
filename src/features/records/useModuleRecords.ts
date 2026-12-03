import { useCallback, useRef, useState } from 'react'
import { get } from '../../shared/api'
import type { ModuleDef } from '../../shared/types/modules'
import { errorText } from '../../shared/lib/errors'

const serverSearchModules = new Set(['clientes', 'proveedores', 'catalogo', 'cotizaciones', 'pedidos'])

function endpointFor(module: ModuleDef, searchTerm: string) {
  if (!searchTerm || !serverSearchModules.has(module.id)) return module.endpoint
  const path = module.id === 'catalogo' ? '/productos' : module.endpoint.split('?')[0]
  const params = new URLSearchParams({ buscar: searchTerm })
  if (['catalogo', 'cotizaciones', 'pedidos'].includes(module.id)) params.set('limite', '100')
  return `${path}?${params}`
}

function normalizeRecords(moduleId: string, result: any): any[] {
  if (Array.isArray(result)) return result
  if (moduleId === 'calidad') return [
    { mes: 'TOTAL', atendidos: result.atendidos, a_tiempo: result.a_tiempo, otd: result.otd, meta: result.meta },
    ...(result.por_mes || []),
  ]
  return result.items || result.indicadores || []
}

/** API-owned list data; search, sorting and modal state stay in the page. */
export function useModuleRecords(module: ModuleDef) {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const requestSequence = useRef(0)

  const refresh = useCallback(async (searchTerm = '') => {
    const request = ++requestSequence.current
    setLoading(true)
    setError('')
    try {
      const result = await get<any>(endpointFor(module, searchTerm))
      if (request === requestSequence.current) setRows(normalizeRecords(module.id, result))
    } catch (cause) {
      if (request === requestSequence.current) setError(errorText(cause))
    } finally {
      if (request === requestSequence.current) setLoading(false)
    }
  }, [module])

  return { rows, loading, error, refresh }
}
