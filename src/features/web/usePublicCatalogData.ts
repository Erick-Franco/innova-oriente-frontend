import { useEffect, useRef, useState } from 'react'
import { get } from '../../shared/api'

export type PublicProduct = {
  sku: string
  nombre: string
  descripcion: string | null
  linea: string
  categoria: string
  marca: string | null
  unidad: string
  precio_referencial_sin_igv: string
  precio_referencial_con_igv: string
  disponibilidad: string
  tiene_imagen: boolean
}
export type PublicGroup = { linea: string; categorias: { categoria: string; productos: number }[] }
type PublicCatalogResponse = { total: number; items: PublicProduct[] }

/** Public API data. Search and filter controls remain local UI state in the page. */
export function usePublicCatalogData(search: string, line: string, category: string, page: number, retry = 0) {
  const [products, setProducts] = useState<PublicProduct[]>([])
  const [groups, setGroups] = useState<PublicGroup[]>([])
  const [company, setCompany] = useState<any>({})
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const requestSequence = useRef(0)

  useEffect(() => {
    let active = true
    get<PublicGroup[]>('/publico/categorias').then(result => { if (active) setGroups(result) }).catch(() => { })
    get('/publico/empresa').then(result => { if (active) setCompany(result) }).catch(() => { })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const request = ++requestSequence.current
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ limite: '24', desplazamiento: String(page * 24) })
      if (search) params.set('buscar', search)
      if (line) params.set('linea', line)
      if (category) params.set('categoria', category)
      setLoading(true)
      if (page === 0) setProducts([])
      get<PublicCatalogResponse>(`/publico/catalogo?${params}`)
        .then(result => {
          if (request !== requestSequence.current) return
          setProducts(current => page === 0 ? result.items : [...current, ...result.items])
          setTotal(result.total)
          setError('')
        })
        .catch(cause => {
          if (request === requestSequence.current) setError(cause instanceof Error ? cause.message : 'No se pudo cargar el catálogo')
        })
        .finally(() => { if (request === requestSequence.current) setLoading(false) })
    }, 220)
    return () => window.clearTimeout(timer)
  }, [search, line, category, page, retry])

  return { products, groups, company, total, loading, error, hasMore: products.length < total }
}
