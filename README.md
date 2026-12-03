# Innova Oriente · Frontend

Aplicación independiente de gestión para la API de Innova Oriente. Está construida con React, TypeScript y Vite, y consume el backend en `http://localhost:8000/api/v1`.

## Iniciar en local

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173). El backend debe estar disponible en `http://localhost:8000` y permitir ese origen mediante `CORS_ORIGINS`.

Para cambiar la URL de la API, edita `VITE_API_URL` en el `.env` local. El `.env` está excluido de Git. No guardes secretos del backend aquí.

## Pantallas

- Dashboard e indicadores visibles según permisos.
- Clientes, proveedores, catálogo e importación de productos CSV.
- Cotizaciones, pedidos, despachos, PDF y guías.
- Inventario, alertas, ajuste de mínimos, carga de saldo inicial CSV, ajustes aprobados y Kárdex.
- Órdenes de compra, recepción, calidad de proveedores y OTD.
- Comprobantes internos, cuentas por cobrar y registro de pagos.
- Reportes, usuarios, auditoría, consultas públicas, parámetros y copias de seguridad.
- Catálogo institucional público en `/web`, con filtros, formulario de consultas y código QR compartible.

La navegación usa `usuario.permisos`. Si el backend devuelve `debe_cambiar_password: true`, solo aparece el cambio obligatorio de clave. El token se envía en cada solicitud autenticada y se intenta registrar el cierre de sesión en la auditoría.

Los decimales se conservan como cadenas y `decimal.js` se usa para construir importes sin convertirlos a punto flotante. La API sigue siendo la autoridad para permisos y reglas de negocio; sus errores se muestran en la interfaz.

## Estructura del frontend

```text
src/
  app/                 composición de aplicación y navegación
  features/            pantallas, registry y configuración por dominio
    auth/              login y cambio obligatorio de contraseña
    partners/          clientes y proveedores
    catalog/           productos, marcas, categorías y unidades
    sales/             cotizaciones y pedidos
    inventory/         existencias, alertas, ajustes y Kárdex
    logistics/         despachos, compras y recepciones
    billing/           comprobantes y cobranzas
    analytics/         calidad, reportes y auditoría
    administration/    usuarios, consultas, respaldos y parámetros
    dashboard/         panel e indicadores
    portal/            búsqueda global
    records/           tabla dinámica, formularios y acciones de registros
    web/               catálogo institucional público
  shared/
    styles/            hojas globales de la aplicación
    api/               cliente HTTP, token y descargas
    lib/               formato de importes/fechas y errores
    types/             contratos compartidos
    ui/                controles compartidos
```

La configuración de cada dominio vive con su feature; `src/features/registry.ts` solo reúne esas definiciones para navegación y búsqueda. Los datos obtenidos de la API se cargan en hooks de feature (`useModuleRecords`, `useDashboardData`). El estado de interfaz —búsqueda local, orden, modal y filtros— queda en las páginas o componentes que lo presentan. Las llamadas HTTP comunes y el token pertenecen a `shared/api`.

## Formularios operativos

Los formularios usan selectores para elegir clientes, productos, proveedores, almacenes y pedidos existentes. Las líneas de cotización, compra y ajuste se editan como filas; no es necesario escribir el JSON manualmente. Las importaciones usan las plantillas CSV del repositorio backend y se validan como una operación completa.

El PDF de cotización, la guía de remisión y los documentos internos se descargan desde la aplicación. El envío por correo o WhatsApp sigue siendo manual, como indica la guía funcional.
