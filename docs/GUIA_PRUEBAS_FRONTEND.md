# Guía de uso y pruebas del frontend

Esta guía explica cómo iniciar el frontend y recorrer sus secciones principales. El frontend funciona como una aplicación independiente y consume la API del backend.

## 1. Requisitos

- Node.js y npm instalados.
- El backend ejecutándose en `http://localhost:8000`.
- Una base PostgreSQL inicializada y con los datos que se quieran probar.
- La API debe permitir `http://localhost:5173` en `CORS_ORIGINS`.

## 2. Iniciar la aplicación

Desde PowerShell, abre la carpeta `innova-oriente-frontend` y ejecuta:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173). Si la API usa otra dirección, cambia `VITE_API_URL` en el `.env` local. No compartas ni subas ese archivo.

Para generar y revisar la versión de producción:

```powershell
npm run build
npm run preview
```

## 3. Usuarios de demostración

Usa la contraseña inicial `Innova2026demo` con cualquiera de estas cuentas:

| Correo | Área de referencia |
| --- | --- |
| `aleli@innovaoriente.pe` | Administración y permisos amplios |
| `yesenia@innovaoriente.pe` | Logística |
| `nino@innovaoriente.pe` | Gerencia |
| `julmer@innovaoriente.pe` | Sistemas |

La primera vez, el sistema solicita cambiar la contraseña. La nueva clave debe tener al menos 10 caracteres y contener letras y números. Después del cambio, inicia sesión con esa clave. El menú aparece según los permisos efectivos de la cuenta.

## 4. Recorrido recomendado

### A. Configuración inicial

1. Entra con una cuenta que tenga permisos de configuración.
2. Revisa **Configuración** y completa los parámetros que use tu instalación.
3. En **Categorías**, crea las categorías necesarias para clasificar productos.
4. En **Unidades**, verifica las unidades de medida. Marca si aceptan cantidades fraccionarias.
5. En **Almacenes**, registra los almacenes que utilizará el inventario.
6. En **Marcas**, registra las marcas que quieras usar en el catálogo.

### B. Clientes y proveedores

1. Abre **Clientes** y crea un cliente con su documento, razón social y datos disponibles.
2. En el detalle del cliente, registra una dirección fiscal y, cuando corresponda, una dirección de entrega.
3. Abre **Proveedores** y registra al menos un proveedor.
4. Completa categorías y condiciones del proveedor cuando esos datos sean relevantes para compras.

Las direcciones del cliente se usan como destino de pedidos y guías de remisión.

### C. Catálogo e inventario

1. En **Catálogo**, crea un producto con SKU sin espacios (por ejemplo, `MAT-001`), nombre, categoría y unidad.
2. Ingresa el precio referencial sin IGV. Se admiten importes no negativos con hasta dos decimales.
3. Para productos físicos, carga el saldo inicial desde **Inventario** o registra una recepción/ajuste autorizado.
4. Revisa **Alertas de stock** y **Kárdex** para confirmar existencias y movimientos.

Un SKU admite letras, números, guion (`-`), guion bajo (`_`) y punto (`.`). No admite espacios.

### D. Venta: cotización a pedido

1. En **Cotizaciones**, crea una cotización y selecciona el cliente.
2. Agrega una o más líneas. Selecciona productos del catálogo e ingresa cantidades y precios.
3. Guarda y usa las acciones disponibles para enviar, aprobar o anular según el estado y tus permisos.
4. En **Pedidos**, revisa el resultado de la cotización aprobada y completa la adjudicación cuando corresponda.
5. En **Despachos**, prepara un despacho para un pedido habilitado y selecciona el almacén de salida.
6. Confirma el despacho solo cuando fecha y datos de traslado sean correctos. La confirmación descuenta stock y genera la guía.

**Requisito del despacho:** el almacén debe tener asociada una dirección de origen en el backend. La pantalla de confirmación permite seleccionar la dirección de destino del cliente, pero actualmente no permite registrar ni asignar la dirección del almacén. Si aparece “El almacén no tiene dirección registrada (punto de partida de la guía)”, solicita que se configure esa asociación antes de confirmar.

### E. Compra: orden a recepción

1. En **Órdenes de compra**, crea una orden y selecciona un proveedor.
2. Agrega productos, cantidades y costos unitarios.
3. Emite la orden cuando esté completa.
4. En **Recepciones**, selecciona una orden emitida y el almacén que recibirá los productos.
5. Registra las cantidades efectivamente recibidas y completa la recepción.
6. Revisa **Inventario** y **Kárdex** para comprobar que el movimiento se registró.

### F. Comprobantes y cobranzas

1. Desde **Comprobantes internos**, selecciona un pedido que esté pendiente de comprobante.
2. Registra el documento y los datos requeridos por la API.
3. En **Cuentas por cobrar**, localiza la cuenta generada.
4. Registra pagos parciales o totales según corresponda y revisa el saldo pendiente.

### G. Seguimiento y administración

- **Evaluación de proveedores / Calidad y OTD:** registra evaluaciones y consulta el desempeño.
- **Reportes:** selecciona los filtros disponibles y revisa o exporta los resultados.
- **Consultas web:** revisa las consultas enviadas desde el catálogo público y actualiza su estado.
- **Usuarios:** administra cuentas y accesos según tu permiso.
- **Auditoría:** consulta acciones registradas por el sistema.
- **Copias de seguridad:** crea un respaldo y revisa su estado y detalle. El backend necesita PostgreSQL Client y una ruta válida a `pg_dump.exe` configurada en `PG_DUMP_PATH`; esa variable va en el entorno del backend, no en el `.env` del frontend.
- **Catálogo web:** abre [http://localhost:5173/web](http://localhost:5173/web) para consultar productos publicados y enviar una consulta pública.

## 5. Formularios, tablas y errores

- Los selectores muestran registros existentes; crea primero el cliente, proveedor, producto o almacén que necesites.
- Las líneas de venta, compra e inventario se agregan con **Agregar producto**. No es necesario escribir líneas en JSON.
- Los importes se manejan como decimales exactos; la interfaz evita usar `parseFloat` para hacer cálculos monetarios.
- Las tablas permiten buscar y ordenar desde los encabezados. Las acciones aparecen según estado y permisos.
- Si una operación no se completa, lee el aviso mostrado por la interfaz. Los errores `401` suelen indicar sesión vencida o credenciales incorrectas; `403`, falta de permiso; y `422`, datos que no cumplen una regla de la API.
- Para un `422`, corrige el campo indicado y vuelve a enviar. Ejemplo: `SKU PRODUCTO` no es válido por el espacio; usa `SKU-PRODUCTO`.
- Usa **Actualizar** para volver a cargar la información de la tabla después de un cambio.

## 6. Comprobación rápida

1. Inicia sesión y confirma que ves el menú correspondiente a tu cuenta.
2. Prueba cambiar contraseña si es el primer ingreso.
3. Crea una categoría, unidad, cliente, proveedor y producto de prueba.
4. Registra existencias y comprueba **Inventario**, **Alertas de stock** y **Kárdex**.
5. Recorre una cotización hasta pedido y prepara un despacho. Para confirmarlo, primero debe estar configurada la dirección de origen del almacén.
6. Recorre una orden de compra hasta recepción y confirma el ingreso en inventario.
7. Verifica que búsqueda, ordenamiento, actualización de tablas y permisos respondan como se espera.
8. Cierra sesión usando el menú de confirmación.

Al probar cambios que escriben datos, usa registros de demostración para no alterar información operativa.
