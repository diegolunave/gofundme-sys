# Verificación responsive — Impulsa (H1.2)

## Pantallas incluidas

- `clon/index.html`: inicio y exploración de campañas.
- `clon/campana.html`: detalle de una campaña.
- `clon/donar.html`: formulario propio de aporte simulado para el prototipo académico. No reproduce el checkout ni los métodos de pago de GoFundMe; no procesa cobros reales.

## Implementación observada en el código

- CSS compartido: `clon/css/styles.css`.
- JavaScript puro: `clon/js/app.js`, cargado con `defer`.
- Breakpoint principal: `max-width: 768px`, que convierte las columnas principales en una sola columna.
- Breakpoint compacto: `max-width: 400px`, que ajusta el tamaño del título principal y la cuadrícula de importes.
- El menú móvil de inicio y detalle se controla con JavaScript y actualiza `aria-expanded`.
- Las imágenes incluyen dimensiones intrínsecas, `srcset` y `sizes` en las pantallas donde corresponde.

## Verificación manual reportada

El desarrollador indicó que las páginas `campana.html` y `donar.html` funcionan y que la versión responsive fue revisada, sin observaciones visuales pendientes. Esta nota recoge el resultado reportado, pero el ZIP revisado no incluye capturas independientes de las vistas a 375 px y 1280 px.

## Capturas pendientes para evidencia reproducible

Guardar las siguientes capturas en `docs/capturas/`:

| Archivo sugerido | Viewport | Qué debe verse |
|---|---:|---|
| `responsive-inicio-375.png` | 375 px | Inicio, menú móvil y tarjetas sin desbordamiento horizontal. |
| `responsive-campana-375.png` | 375 px | Detalle y resumen de campaña apilados. |
| `responsive-aporte-375.png` | 375 px | Formulario simulado legible y controles dentro del ancho. |
| `responsive-inicio-1280.png` | 1280 px | Inicio en distribución de escritorio. |
| `responsive-campana-1280.png` | 1280 px | Detalle y panel lateral en columnas. |
| `responsive-aporte-1280.png` | 1280 px | Formulario y resumen en columnas. |

Antes de capturar, comprueba que no exista scroll horizontal, que los botones sean utilizables y que el texto no quede cortado. No se debe presentar una captura no tomada como evidencia.
