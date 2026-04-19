# Finanzas

Esta es una app web estática para manejar finanzas. Específicamente, registra gastos diarios que se realizan durante el mes.

## Framework

Se usa Svelte 5 como framework web.

https://svelte.dev/docs/llms

## Estilos

Se usa como base Bulma CSS para que la app se responsiva y fácil de estilizar.

https://bulma.io/documentation/

## Validaciones

bun run check

## Implementación

En la página principal se debe poder registrar un nuevo gasto.

- Un gasto es monto de dinero en CLP (ejemplo: doce mil quinentos pesos se escribe $12.500).
- Se asocian a un motivo como: luz, agua, gas, supermercado. El motivo es un listado filtrable por nombre. El listado parte vacío, pero el usuario puede agregar motivos mediante un modal.
- Hay una fecha asociada al monto. Esa fecha se almacena como dd-mm-yyyy (01-07-2026).
- Puede haber archivos adjuntos a un gasto, como pdf, imágenes, etc.

Los gastos se visualizan como un listado. Por defecto se muestran los gastos del mes, pero se pueden alternar para verlos como: gastos de hoy, semanales, mensuales, anuales.

Siempre se muestra el total de los gastos, ya sea diario, semanal, mensual o anual.

## Detalles de la Implementación Realizada

- Estado Global (`src/lib/state.svelte.ts`): Utiliza runas de Svelte 5 (`$state`) y esquemas de Zod para la validación de `Expense` (Gasto) y `Motif` (Motivo).
- Persistencia: Los datos se guardan automáticamente en `localStorage` bajo la clave `finanzas_state`.
- Registro de Gastos: Ubicado en la página principal (`Home.svelte`). Incluye formateo automático a CLP, selección de fecha mediante selector nativo (`type="date"`) y carga de adjuntos.
- Interfaz de Usuario: Implementa un sistema de navegación entre tres vistas mutuamente excluyentes (Listado, Formulario de Gasto y Selector de Motivos), optimizando el espacio y la experiencia en pantallas pequeñas.
- Diseño Responsivo: Utiliza el sistema de Bulma CSS (`table-container`, apilamiento adaptativo de elementos `level`) para asegurar una experiencia óptima tanto en móviles como en escritorio.
- Gestión de Motivos: Implementado con una vista dedicada que permite filtrar motivos existentes por nombre y añadir nuevos motivos utilizando el mismo campo de búsqueda, facilitando el flujo de registro.
- Filtros Temporales: Soporta vistas de hoy, semana, mes y año, con recalculo automático del total y estados visuales claros (etiquetados como "de hoy", "semanal", "mensual" y "anual").
- Visualización de Datos: Integra Plotly.js con tipado estricto de TypeScript para mostrar gráficos de distribución por motivo (Pie Chart) y tendencia temporal con comparativas respecto al periodo anterior (Line Chart), organizados mediante un sistema de pestañas.
- Estilos y Contraste: Todos los botones utilizan la clase `has-text-white` para garantizar legibilidad, con fondos que transmiten el propósito de la acción (éxito, información, cancelación).
- Utilidades (`src/lib/utils.ts`): Funciones para manejo de fechas en formato `dd-mm-yyyy`, comparativas de periodos y formateo de moneda CLP.
