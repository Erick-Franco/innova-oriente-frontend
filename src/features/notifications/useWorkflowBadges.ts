import { useCallback, useEffect, useState } from 'react'
import { get } from '../../shared/api'

type BadgeRule = { id: string; permissions: string[]; path: string }

const rules: BadgeRule[] = [
  { id: 'alertas', permissions: ['inventario.ver'], path: '/inventario/alertas' },
  { id: 'cotizaciones', permissions: ['cotizaciones.ver'], path: '/cotizaciones?estado=ENVIADA&limite=100' },
  { id: 'pedidos', permissions: ['pedidos.ver', 'pedidos.aprobar'], path: '/pedidos?estado=REGISTRADA&limite=100' },
  { id: 'despachos', permissions: ['despachos.ver', 'despachos.gestionar'], path: '/despachos?estado=PREPARADO' },
  { id: 'compras', permissions: ['compras.ver', 'compras.gestionar'], path: '/ordenes-compra?estado=BORRADOR' },
  { id: 'recepciones', permissions: ['recepciones.gestionar'], path: '/recepciones?estado=BORRADOR' },
  { id: 'ajustes', permissions: ['inventario.ver', 'inventario.aprobar_ajuste'], path: '/inventario/ajustes?estado=PENDIENTE' },
  { id: 'consultas', permissions: ['clientes.ver'], path: '/consultas-web?estado=NUEVA' },
  { id: 'cobranzas', permissions: ['cobranzas.ver'], path: '/cuentas-por-cobrar?estado_cobranza=VENCIDO' },
  { id: 'backups', permissions: ['backups.gestionar'], path: '/backups' },
]

function recordCount(result: any, id: string) {
  if (id === 'backups') return Array.isArray(result) ? result.filter(item => item.estado === 'FALLIDA').length : 0
  if (Array.isArray(result)) return result.length
  if (typeof result?.total === 'number') return result.total
  if (Array.isArray(result?.items)) return result.items.length
  return 0
}

/** Polls only workflow queues the current user is allowed to see. */
export function useWorkflowBadges(permissions: Set<string>) {
  const [badges, setBadges] = useState<Record<string, number>>({})

  const refresh = useCallback(async () => {
    const visibleRules = rules.filter(rule => rule.permissions.every(permission => permissions.has(permission)))
    const results = await Promise.all(visibleRules.map(async rule => {
      try { return [rule.id, recordCount(await get(rule.path), rule.id)] as const }
      catch { return [rule.id, 0] as const }
    }))
    setBadges(Object.fromEntries(results))
  }, [permissions])

  useEffect(() => {
    void refresh()
    const interval = window.setInterval(() => void refresh(), 60_000)
    const onFocus = () => void refresh()
    const onDataChanged = () => window.setTimeout(() => void refresh(), 250)
    window.addEventListener('focus', onFocus)
    window.addEventListener('innova:data-changed', onDataChanged)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('innova:data-changed', onDataChanged)
    }
  }, [refresh])

  return badges
}
