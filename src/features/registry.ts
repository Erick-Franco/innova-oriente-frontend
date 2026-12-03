import type { ModuleDef } from '../shared/types/modules'
import { partnersModules } from './partners/modules'
import { catalogModules } from './catalog/modules'
import { salesModules } from './sales/modules'
import { inventoryModules } from './inventory/modules'
import { logisticsModules } from './logistics/modules'
import { billingModules } from './billing/modules'
import { analyticsModules } from './analytics/modules'
import { administrationModules } from './administration/modules'

export type { Action, Field, ModuleDef } from '../shared/types/modules'

export const modules: ModuleDef[] = [
  ...partnersModules,
  ...catalogModules,
  ...salesModules,
  ...inventoryModules,
  ...logisticsModules,
  ...billingModules,
  ...analyticsModules,
  ...administrationModules,
]

export const navGroups = [
  { label: 'Resumen', ids: ['dashboard'] },
  { label: 'Comercial', ids: ['clientes', 'cotizaciones', 'pedidos', 'comprobantes', 'cobranzas'] },
  { label: 'Operaciones', ids: ['catalogo', 'marcas', 'categorias', 'unidades', 'almacenes', 'inventario', 'alertas', 'ajustes', 'kardex', 'despachos', 'compras', 'recepciones'] },
  { label: 'Seguimiento', ids: ['proveedores', 'evaluaciones', 'calidad', 'reportes', 'consultas'] },
  { label: 'Administración', ids: ['usuarios', 'auditoria', 'backups', 'parametros'] },
]

export function moduleById(id: string) { return modules.find(module => module.id === id) }
