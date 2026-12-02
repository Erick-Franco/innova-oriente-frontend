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

## Formularios operativos

Algunas pantallas piden IDs de registros y listas de detalle en JSON, de acuerdo con los contratos de la API. Los IDs se consultan en sus módulos correspondientes. Para líneas de cotización, ajustes y compras, el formulario muestra el formato JSON esperado en sus etiquetas o ayudas. Las importaciones usan las plantillas del repositorio backend.

El PDF de cotización, la guía de remisión y los documentos internos se descargan desde la aplicación. El envío por correo o WhatsApp sigue siendo manual, como indica la guía funcional.
