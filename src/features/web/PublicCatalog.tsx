import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import Decimal from 'decimal.js'
import { ArrowRight, Check, ChevronDown, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { API_BASE, money, post } from '../../shared/api'
import { usePublicCatalogData } from './usePublicCatalogData'

export default function PublicCatalog() {
  const [search, setSearch] = useState('')
  const [line, setLine] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(0)
  const [retry, setRetry] = useState(0)
  const [sort, setSort] = useState('name')
  const [showQr, setShowQr] = useState(false)
  const [copied, setCopied] = useState(false)
  const [contact, setContact] = useState(false)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [contactError, setContactError] = useState('')
  const [shareError, setShareError] = useState('')
  const [productSku, setProductSku] = useState('')
  const { products, groups, company, total, loading, error, hasMore } = usePublicCatalogData(search, line, category, page, retry)

  useEffect(() => { setPage(0) }, [search, line, category])

  const orderedProducts = useMemo(() => [...products].sort((a, b) => {
    if (sort === 'price-asc') return new Decimal(a.precio_referencial_con_igv).comparedTo(b.precio_referencial_con_igv)
    if (sort === 'price-desc') return new Decimal(b.precio_referencial_con_igv).comparedTo(a.precio_referencial_con_igv)
    return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base', numeric: true })
  }), [products, sort])

  function openContact(sku = '') {
    setProductSku(sku)
    setContact(true)
    setSent(false)
    setContactError('')
  }

  async function sendContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setContactError('')
    setSending(true)
    const form = new FormData(event.currentTarget)
    try {
      await post('/publico/consultas', {
        nombre: form.get('nombre'), organizacion: form.get('organizacion') || null,
        email: form.get('email'), telefono: form.get('telefono') || null,
        mensaje: form.get('mensaje'), producto_sku: form.get('producto_sku') || null,
        sitio_web: form.get('sitio_web') || '',
      })
      setSent(true)
    } catch (cause) {
      setContactError(cause instanceof Error ? cause.message : 'No se pudo enviar tu consulta. Intenta nuevamente.')
    } finally {
      setSending(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/web`)
      setCopied(true)
      setShareError('')
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setShareError('No se pudo copiar automáticamente. Copia la dirección desde la barra del navegador.')
    }
  }

  const categories = line ? groups.find(group => group.linea === line)?.categorias || [] : groups.flatMap(group => group.categorias)
  const activeFilters = Boolean(search || line || category)

  return <div className="public-site">
    <header className="public-header">
      <a href="/web" className="public-brand"><span className="brand-mark">I</span><span><b>INNOVA ORIENTE</b><small>SUMINISTROS PARA CADA PROYECTO</small></span></a>
      <nav><a href="#catalogo">Catálogo</a><a href="#empresa">Nosotros</a><button className="public-contact" onClick={() => openContact()}>Contáctanos <ArrowRight size={14} /></button></nav>
    </header>

    <section className="public-hero">
      <div className="public-hero-copy"><span className="eyebrow">SOLUCIONES PARA TU NEGOCIO</span><h1>Lo que necesitas,<br /><em>cuando lo necesitas.</em></h1><p>Encuentra productos y suministros confiables para tus proyectos. Atención cercana, precios referenciales y soluciones a tu medida.</p><a href="#catalogo" className="button button-gold">Explorar catálogo <ArrowRight size={15} /></a><div className="hero-proof"><span><i /> Atención personalizada</span><span><i /> Variedad y calidad</span></div></div>
      <div className="hero-visual"><div className="hero-disc disc-back" /><div className="hero-disc disc-front"><div className="hero-stamp">IO</div><div className="hero-rings" /><div className="hero-product-bars"><i /><i /><i /><i /><i /></div></div><div className="hero-card"><span className="hero-card-icon"><ShoppingBag size={17} /></span><span><b>Todo para tu empresa</b><small>Una sola atención, múltiples soluciones</small></span></div><div className="hero-coordinate">09° 19' S · 70° 22' O</div></div>
    </section>

    <section className="public-catalog" id="catalogo">
      <div className="public-section-head"><div><span className="eyebrow muted">PRODUCTOS SELECCIONADOS</span><h2>Explora nuestro catálogo</h2><p>Precios referenciales sujetos a disponibilidad y cotización.</p></div><button className="qr-button" onClick={() => setShowQr(value => !value)}>▦ <span>{showQr ? 'Ocultar QR' : 'Compartir catálogo'}</span></button></div>
      <div className="catalog-toolbar">
        <label className="catalog-search"><Search size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Busca por producto, marca o SKU" /><kbd>Buscar</kbd></label>
        <div className="catalog-filters"><label><select aria-label="Filtrar por línea" value={line} onChange={event => { setLine(event.target.value); setCategory('') }}><option value="">Todas las líneas</option>{groups.map(group => <option key={group.linea} value={group.linea}>{group.linea}</option>)}</select><ChevronDown size={14} /></label><label><select aria-label="Filtrar por categoría" value={category} onChange={event => setCategory(event.target.value)}><option value="">Todas las categorías</option>{categories.map(item => <option key={item.categoria} value={item.categoria}>{item.categoria} ({item.productos})</option>)}</select><ChevronDown size={14} /></label><label className="catalog-sort"><SlidersHorizontal size={14} /><select aria-label="Ordenar productos visibles" value={sort} onChange={event => setSort(event.target.value)}><option value="name">Nombre A–Z</option><option value="price-asc">Menor precio (visibles)</option><option value="price-desc">Mayor precio (visibles)</option></select><ChevronDown size={14} /></label></div>
      </div>
      {activeFilters && <div className="catalog-active-filters"><span>{total} resultado{total === 1 ? '' : 's'}</span><button onClick={() => { setSearch(''); setLine(''); setCategory('') }}>Limpiar filtros</button></div>}
      {showQr && <div className="qr-panel"><QRCodeSVG value={`${window.location.origin}/web`} size={90} level="M" /><span><b>Comparte el catálogo</b><small>Escanea el código o copia el enlace para enviarlo a tus clientes.{shareError && <em>{shareError}</em>}</small></span><button onClick={copyLink}>{copied ? 'Enlace copiado ✓' : 'Copiar enlace'}</button></div>}
      {error && <div className="alert alert-error">{error} <button className="text-link" onClick={() => setRetry(value => value + 1)}>Reintentar</button></div>}
      <div className="public-product-grid">{loading && !products.length ? Array.from({ length: 8 }).map((_, index) => <div className="product-skeleton" key={index} />) : orderedProducts.map((product, index) => <article className="product-card" key={product.sku}><div className={`product-photo photo-${index % 6}`}>{product.tiene_imagen ? <img src={`${API_BASE}/publico/catalogo/${encodeURIComponent(product.sku)}/imagen`} alt={product.nombre} loading="lazy" /> : <div className="product-monogram">{product.nombre.split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase()}</div>}<span className="product-line">{product.linea}</span></div><div className="product-info"><small>{product.categoria}{product.marca ? ` · ${product.marca}` : ''}</small><h3>{product.nombre}</h3><span className="product-unit">SKU {product.sku} · Venta por {product.unidad}</span><div className="product-price"><b>{money(product.precio_referencial_con_igv)}</b><span>incluye IGV</span></div><button onClick={() => openContact(product.sku)} className="product-quote">Consultar producto <ArrowRight size={14} /></button></div></article>)}</div>
      {!loading && !products.length && <div className="public-empty">{activeFilters ? 'No encontramos productos con esos filtros.' : 'Todavía no hay productos publicados en el catálogo.'}<br /><button className="text-link" onClick={() => activeFilters ? (setSearch(''), setLine(''), setCategory('')) : openContact() }>{activeFilters ? 'Quitar filtros y ver todo' : 'Solicitar información'}</button></div>}
      <div className="catalog-end"><span>Mostrando {products.length} de {total} productos</span><span>Precios y existencias sujetos a confirmación</span></div>
      {hasMore && <div className="catalog-load-more"><button className="button button-light" disabled={loading} onClick={() => setPage(current => current + 1)}>{loading ? 'Cargando productos…' : 'Cargar más productos'}</button></div>}
    </section>

    <section className="public-about" id="empresa"><div className="about-mark">IO<span>INNOVA<br />ORIENTE</span></div><div><span className="eyebrow">CERCA DE TI</span><h2>Un aliado para cada etapa de tu proyecto.</h2><p>Atendemos a empresas e instituciones con una oferta amplia de suministros y una atención responsable, directa y oportuna.</p></div><div className="about-contact"><small>¿Listo para cotizar?</small><b>{company.email || 'Hablemos de tu proyecto'}</b><button onClick={() => openContact()}>Escríbenos <ArrowRight size={14} /></button></div></section>
    <footer className="public-footer"><a href="/web" className="public-brand"><span className="brand-mark">I</span><span><b>INNOVA ORIENTE</b><small>SUMINISTROS PARA CADA PROYECTO</small></span></a><span>© {new Date().getFullYear()} {company.razon_social || 'Innova Oriente S.A.C.'}</span><span>{company.direccion || 'Madre de Dios · Perú'}</span></footer>

    {contact && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setContact(false)}><section className="modal public-modal"><div className="modal-header"><div><div className="eyebrow muted">ATENCIÓN COMERCIAL</div><h2>{sent ? 'Consulta recibida' : 'Cuéntanos qué necesitas'}</h2><p>{sent ? 'Nuestro equipo se pondrá en contacto contigo pronto.' : 'Déjanos tus datos y te responderemos a la brevedad.'}</p></div><button className="icon-button" aria-label="Cerrar" onClick={() => setContact(false)}>×</button></div>{sent ? <div className="sent-state"><span><Check size={23} /></span><b>¡Gracias por escribirnos!</b><small>Recibimos tu consulta correctamente.</small><button className="button button-primary" onClick={() => setContact(false)}>Listo</button></div> : <form className="record-form" onSubmit={sendContact}><div className="form-grid"><label className="field-label">Nombre completo *<input name="nombre" required minLength={2} maxLength={160} placeholder="Tu nombre completo" /></label><label className="field-label">Correo electrónico *<input name="email" type="email" required placeholder="nombre@empresa.com" /></label><label className="field-label">Empresa / organización<input name="organizacion" maxLength={200} placeholder="Nombre de tu empresa (opcional)" /></label><label className="field-label">Teléfono<input name="telefono" maxLength={30} placeholder="999 999 999 (opcional)" /></label><label className="field-label field-wide">¿Qué producto te interesa?<input name="producto_sku" value={productSku} onChange={event => setProductSku(event.target.value)} placeholder="SKU del producto (opcional)" /></label><label className="field-label field-wide">Cuéntanos un poco más *<textarea name="mensaje" required minLength={5} maxLength={3000} rows={4} placeholder="Cuéntanos qué producto o servicio necesitas" /></label><input name="sitio_web" className="honeypot" tabIndex={-1} autoComplete="off" /></div>{contactError && <div className="alert alert-error">{contactError}</div>}<div className="modal-actions"><button type="button" className="button button-light" onClick={() => setContact(false)}>Cancelar</button><button className="button button-primary" disabled={sending}>{sending ? 'Enviando…' : <>Enviar consulta <ArrowRight size={14} /></>}</button></div></form>}</section></div>}
  </div>
}
