import { Link } from 'react-router-dom'
import { money, dateText } from '../../shared/api'
import { modules } from '../registry'
import { Status } from '../../shared/ui/RecordCell'
import { useDashboardData } from './useDashboardData'

export function Dashboard({ permissions }: { permissions: Set<string> }) {
  const { data, error, loading } = useDashboardData()
  const metrics = data?.indicadores || {}
  const cards = [
    { key: 'ventas_mes', title: 'Ventas del mes', icon: '↗', amount: true, sub: (x: any) => `${x.comprobantes || 0} comprobantes registrados`, color: 'blue' },
    { key: 'stock_critico', title: 'Alertas de inventario', icon: '!', sub: () => 'Productos por debajo del mínimo', color: 'orange' },
    { key: 'cotizaciones_pendientes', title: 'Cotizaciones enviadas', icon: '◷', amount: true, sub: (x: any) => `${x.enviadas || 0} propuestas por responder`, color: 'violet', field: 'monto_enviado' },
    { key: 'cobranzas', title: 'Saldo por cobrar', icon: '$', amount: true, sub: (x: any) => `${x.vencidas || 0} cuentas vencidas`, color: 'green', field: 'saldo_total' },
    { key: 'pedidos', title: 'Pedidos por despachar', icon: '→', sub: (x: any) => `${x.por_aprobar || 0} pendientes de aprobación`, color: 'blue', field: 'por_despachar' },
    { key: 'compras', title: 'Compras pendientes', icon: '⌁', sub: (x: any) => `${x.pendientes_recepcion || 0} órdenes por recibir`, color: 'orange', field: 'pendientes_recepcion' },
  ]
  const shown = cards.filter(c => metrics[c.key] !== undefined)
  return <><div className="welcome-row"><div><div className="eyebrow muted">RESUMEN OPERATIVO · {new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}</div><h1>Hola, {data?.usuario?.split(' ')[0] || 'bienvenido'} <span className="wave">✳</span></h1><p>Aquí tienes lo que está pasando en tu operación hoy.</p></div><button className="button button-light" onClick={() => location.reload()}>↻ <span>Actualizar</span></button></div>
    {error && <div className="alert alert-error">{error}</div>}{loading ? <div className="metric-grid">{Array.from({ length: 4 }).map((_, i) => <div className="skeleton-card" key={i} />)}</div> : <div className="metric-grid">{shown.map((c, i) => { const x = metrics[c.key] || {}; const value = x[c.field || (c.amount ? 'total' : 'productos')] ?? x[c.field || 'total'] ?? '0'; return <div className="metric-card" key={c.key}><div className="metric-top"><span>{c.title}</span><span className={`metric-icon ${c.color}`}>{c.icon}</span></div><div className="metric-value">{c.amount ? money(value) : value}<span className="metric-caption">{c.key === 'stock_critico' ? 'productos' : c.key === 'pedidos' ? 'por despachar' : ''}</span></div><div className="metric-foot"><span className="metric-foot-dot" />{c.sub(x)}</div><div className={`metric-accent ${c.color}`} style={{ width: `${Math.max(24, Math.min(92, 25 + (i * 13) % 70))}%` }} /></div> })}{!shown.length && <div className="empty-panel">Tu cuenta no tiene indicadores asignados todavía.</div>}</div>}
    <div className="dashboard-lower"><section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow muted">ACTIVIDAD</span><h3>Pedidos recientes</h3></div>{permissions.has('pedidos.ver') && <Link className="text-link" to="/pedidos">Ver todos <span>→</span></Link>}</div>{metrics.ultimos_pedidos?.length ? <div className="recent-list">{metrics.ultimos_pedidos.map((x: any) => <div className="recent-row" key={x.id}><div className="recent-symbol">{x.numero?.slice(-2) || 'OV'}</div><div className="recent-copy"><b>{x.cliente}</b><small>{x.numero} · entrega {dateText(x.fecha_entrega_comprometida)}</small></div><span className="recent-amount">{money(x.total)}</span><Status value={x.estado} /></div>)}</div> : <div className="empty-inline">{loading ? 'Cargando actividad…' : 'No hay pedidos recientes para mostrar.'}</div>}</section><section className="panel quick-panel"><div className="panel-heading"><div><span className="eyebrow muted">ACCESO RÁPIDO</span><h3>Ir a una sección</h3></div><span className="quick-spark">✳</span></div><div className="quick-grid">{modules.filter(m => permissions.has(m.permission)).slice(0, 8).map(m => { const Icon = m.icon; return <Link to={`/${m.id}`} key={m.id} className="quick-link"><span><Icon size={17} /></span>{m.title}<b>↗</b></Link> })}</div></section></div>
  </>
}
