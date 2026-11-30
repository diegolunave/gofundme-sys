# Ingeniería inversa · GoFundMe

> **Historia H1.1.** Estudia el sitio con las DevTools del navegador (F12) y documenta al menos 10 hallazgos con capturas. Las capturas de este análisis se guardan en `docs/capturas/`.
>
> **Reglas del ejercicio:** se recrea la experiencia, no la marca. No se deben descargar los archivos de GoFundMe ni recrear pantallas de inicio de sesión o de pago. Las capturas del flujo de donación incluidas aquí se utilizan únicamente como evidencia del análisis; no significan que se vaya a copiar o implementar un checkout.

**Proyecto:** `gofundme-sys`  
**Sitio de referencia:** [https://www.gofundme.com/](https://www.gofundme.com/)  
**Página de campaña observada:** `https://www.gofundme.com/f/help-rosa-flores-fight-on`  
**Fecha de las capturas:** 29 y 30 de noviembre de 2026  
**Herramientas:** Google Chrome y Chrome DevTools  
**Alcance de la evidencia:** capturas de escritorio de la página inicial, menús, una campaña pública, el flujo de donación y los paneles Elements, Console, Network y Lighthouse.

## 1. Estructura (pestaña Elements)

En la captura de Elements se observan indicios de que GoFundMe está construido con **Next.js**: aparece el atributo `lang="en-US"`, un contenedor raíz de la aplicación, un bloque `script` con `id="__NEXT_DATA__"`, recursos bajo rutas `/_next/static/...` y el elemento `next-route-announcer`. Esto permite identificar el framework como indicio técnico, pero no reconstruir toda la arquitectura interna ni el backend.

En la interfaz visible se distinguen estas áreas:

- **Encabezado:** contiene navegación principal, enlaces de acceso y el botón para iniciar una recaudación.
- **Página de inicio:** presenta un bloque principal centrado con título, texto de apoyo y llamada a la acción; más abajo muestra campañas destacadas.
- **Descubrimiento de campañas:** organiza tarjetas con imágenes, títulos, progreso y cantidad recaudada.
- **Detalle de campaña:** presenta el contenido principal en una columna amplia y un resumen de recaudación en una columna lateral.
- **Actualizaciones:** agrupa publicaciones relacionadas con una campaña.

**Etiquetas semánticas:** la captura de Elements no muestra suficientemente desplegado el árbol DOM para confirmar qué etiquetas `header`, `nav`, `main`, `article` o `section` se utilizan, ni para afirmar cuáles faltan. Este punto queda pendiente de inspeccionar expandiendo los nodos correspondientes en Elements.

**Organización del layout:** visualmente se observan una navegación horizontal, un bloque principal centrado, tarjetas en varias columnas y una distribución de dos columnas en el detalle de campaña. Sin embargo, la captura no muestra las reglas CSS calculadas de los contenedores; por tanto, no se puede asegurar si cada distribución está implementada con Flexbox, Grid u otra técnica. Se debe verificar seleccionando los contenedores y revisando `Computed` o `Styles`.

**Evidencia:** [05-devtools-elements.png](capturas/05-elements.png), [01-inicio.png](capturas/01-inicio.png), [03.1-campaña.png](capturas/03.1-campaña.png).

## 2. Sistema de diseño (pestaña Elements → Computed)

La siguiente tabla registra los valores que se pueden estimar visualmente a partir de las capturas. **No son valores CSS confirmados desde Computed**; para cerrar esta sección se debe seleccionar cada elemento en DevTools y copiar el valor calculado.

| Elemento | Valor observado |
| --- | --- |
| Color principal | Verde oscuro en botones principales (aprox. `#244E37`) y verde en el logotipo; el valor exacto debe confirmarse en Computed. |
| Color de fondo | Blanco (`#FFFFFF`) en las áreas principales y gris muy claro en algunas secciones. |
| Tipografía de títulos | Sans serif gruesa. En Elements se observa un recurso `Inter-Extended`; se debe confirmar la familia aplicada al título en Computed. |
| Tipografía de texto | Sans serif; visualmente consistente con la tipografía de los títulos. Familia exacta pendiente de confirmar. |
| Tamaño base del texto | Aproximadamente 16 px por inspección visual; valor CSS exacto pendiente. |
| Espaciado típico | Separaciones visuales frecuentes de aproximadamente 16–24 px entre componentes; valor exacto pendiente. |
| Radio de bordes | Tarjetas con esquinas redondeadas y botones tipo píldora; el radio CSS exacto no se distingue en las capturas. |

**Observaciones del sistema visual:** los botones principales usan verde oscuro, algunos acentos usan verde claro, los fondos son predominantemente blancos y los títulos tienen un peso tipográfico marcado. Las tarjetas de campañas y la tarjeta lateral de recaudación utilizan bordes redondeados.

**Evidencia:** [01-inicio.png](capturas/01-inicio.png), [02.1-navegacion.png](capturas/02.1-navegacion.png), [03.1-campaña.png](capturas/03.1-campaña.png), [05-devtools-elements.png](capturas/05-elements.png).

## 3. Red (pestaña Network → Fetch/XHR)

En la captura de Network se observan solicitudes de distintos tipos, entre ellas recursos `fetch`/`XHR`, documentos, imágenes, fuentes y scripts. En la parte inferior de DevTools se muestran estos datos para esa ejecución:

- **284 requests**.
- **2,0 MB transferred**.
- **21,9 MB resources**.
- **Finish:** 34,07 s.
- **DOMContentLoaded:** 2,47 s.
- **Load:** 19,95 s.

En la lista de solicitudes se alcanzan a distinguir nombres como `collect`, `logs`, `events`, `otherAddress` y recursos identificados como `seg-*-v1-a1.ts`. También se observan respuestas `200`, `204` y `304`, además de algunas solicitudes fallidas.

En la captura de Console aparece una solicitud `GET` a `https://api.gofundme.com/person/v2/account` con respuesta `401 (Unauthorized)`. Esto indica que esa solicitud no fue autorizada en la sesión observada; la captura no permite determinar si se debe a falta de sesión, permisos u otra condición.

- **¿Qué peticiones hace al cargar? ¿A qué URL?** Se observa la carga del sitio `https://www.gofundme.com/` y múltiples recursos de terceros y del propio sitio. La captura de Network no muestra la URL completa de todas las solicitudes, por lo que no es posible enumerarlas con precisión. La llamada a `api.gofundme.com/person/v2/account` se identifica en Console, no se ve completa en la lista de Network.
- **¿Qué formato tienen los datos (JSON)?** No se capturó la pestaña `Preview` o `Response` de una petición Fetch/XHR. Por ello, no se puede afirmar el formato ni presentar un ejemplo real de JSON sin inspeccionar una solicitud concreta.
- **¿Qué pasa en la red cuando filtras o buscas?** Las capturas no muestran una búsqueda o filtro ejecutado mientras Network estaba abierto. Este comportamiento queda pendiente de prueba; se debe activar `Preserve log`, limpiar la lista, ejecutar una búsqueda/filtro y observar si aparece una nueva solicitud Fetch/XHR.

**Interpretación:** el volumen de recursos observado ofrece una oportunidad para que el clon mantenga una implementación ligera, limite dependencias externas y optimice sus imágenes. Los tiempos y cantidades son los que aparecen en una ejecución particular y pueden cambiar según la caché, conexión, extensiones y contenido cargado.

**Evidencia:** [07-devtools-network.png](capturas/07-network.png), [06-devtools-console.png](capturas/06-console.png).

## 4. Estado (pestaña Application)

Las capturas disponibles no incluyen el panel **Application**, por lo que no permiten verificar directamente qué información guarda GoFundMe en cookies, `localStorage` o `sessionStorage`.

De las barras de direcciones sí se pueden registrar estas URL:

- Página de inicio: `https://www.gofundme.com/`.
- Página de campaña: `https://www.gofundme.com/f/help-rosa-flores-fight-on`.
- Inicio del flujo de donación: la URL de campaña incorpora el parámetro `?source=btn_donate` al abrir la ruta de donación.

En las capturas también se observan dos estados visuales del formulario de donación: `Give once` y `Monthly`. Esto demuestra que la interfaz presenta modalidades distintas, pero no demuestra que la selección se almacene en cookies, `localStorage` o en un parámetro de URL.

- **¿Qué guarda en la URL (parámetros)?** Se observa `source=btn_donate` en la URL que se abre desde el botón de donación. No se observan otros parámetros confirmados en las capturas.
- **¿Qué guarda en cookies y localStorage?** No se puede determinar con la evidencia actual. Hace falta revisar `Application → Storage → Cookies`, `Local Storage` y `Session Storage`, sin copiar ni publicar valores privados o identificadores de sesión.

**Evidencia:** las URL visibles en las capturas [03.1-campaña.png](capturas/03.1-campaña.png) y [04.1-donacion.png](capturas/04.1-donacion.png); estados del formulario en [04.3-donaciones-pagomensuales.png](capturas/04.3-donaciones-pagomensuales.png).

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

Se realizaron mediciones de Lighthouse sobre el sitio original GoFundMe y sobre el clon Impulsa. Las capturas muestran resultados de ejecuciones distintas, por lo que los puntajes pueden variar entre una prueba y otra.

### 5.1 Sitio original: GoFundMe

La medición principal visible del sitio original registró:

| Categoría | Puntaje |
| --- | ---: |
| Rendimiento (Performance) | 42 |
| Accesibilidad (Accessibility) | 100 |
| Buenas prácticas (Best Practices) | 73 |
| SEO | 100 |

En la otra ejecución, el rendimiento fue 43. Por tanto, 42 se utiliza como referencia principal y 43 se conserva como variación observada, no como una mejora. Evidencia: [resultado 42](capturas/09.1-lighthouse-gofundme-completo.png) y [ejecución 43](capturas/08.1-lighthouse-gofundme-performance.png).

**Métricas adicionales de las ejecuciones observadas:**

| Métrica | Ejecución 1 | Ejecución 2 |
| --- | ---: | ---: |
| First Contentful Paint (FCP) | 2,4 s | 2,7 s |
| Largest Contentful Paint (LCP) | 4,3 s | 4,1 s |
| Total Blocking Time (TBT) | 18.360 ms | 16.950 ms |
| Cumulative Layout Shift (CLS) | 0,127 | 0,127 |
| Speed Index | 6,5 s | 6,3 s |

Lighthouse señaló oportunidades relacionadas con la entrega de imágenes, recursos que bloquean el renderizado, desplazamientos de diseño, forced reflow y dependencias de red. En una de las capturas se estimó un ahorro de 201 KiB en la entrega de imágenes y de 510 ms en recursos que bloquean el renderizado. Evidencia: [análisis de métricas](capturas/08.2-lighthouse-gofundme-performance-analisis.png) y [análisis de la ejecución completa](capturas/09.1-lighthouse-gofundme-completo-analisis.png).

### 5.2 Clon Impulsa: medición inicial

La primera medición completa utilizada como línea base de Impulsa registró:

| Categoría | Puntaje inicial |
| --- | ---: |
| Rendimiento (Performance) | 77 |
| Accesibilidad (Accessibility) | 100 |
| Buenas prácticas (Best Practices) | 96 |
| SEO | 100 |

Una ejecución adicional registró 81 puntos de Performance. Se conserva 77 como línea base para comparar con la medición posterior a las optimizaciones. Evidencia: [ejecución adicional de 81](capturas/10.1-lighthouse-impulsa-performance.png) y [línea base de 77](capturas/11.1-lighthouse-impulsa-completed.png).

**Métricas de la ejecución inicial de referencia:** Evidencia: [detalle de métricas de la línea base](capturas/11.2-lighthouse-impulsa-completo-analisis.png).

| Métrica | Resultado inicial |
| --- | ---: |
| First Contentful Paint (FCP) | 0,9 s |
| Largest Contentful Paint (LCP) | 3,1 s |
| Total Blocking Time (TBT) | 660 ms |
| Cumulative Layout Shift (CLS) | 0 |
| Speed Index | 0,9 s |

### 5.3 Clon Impulsa: medición después de las mejoras

Después de implementar optimizaciones en el clon, la nueva medición registró:

| Categoría | Puntaje después |
| --- | ---: |
| Rendimiento (Performance) | 88 |
| Accesibilidad (Accessibility) | 100 |
| Buenas prácticas (Best Practices) | 96 |
| SEO | 100 |

**Métricas de la medición posterior:** Evidencia: [Lighthouse final de Impulsa](capturas/12-lighthouse-impulsa-final.png).

| Métrica | Antes | Después |
| --- | ---: | ---: |
| First Contentful Paint (FCP) | 0,9 s | 1,1 s |
| Largest Contentful Paint (LCP) | 3,1 s | 1,8 s |
| Total Blocking Time (TBT) | 660 ms | 460 ms |
| Cumulative Layout Shift (CLS) | 0 | 0 |
| Speed Index | 0,9 s | 1,1 s |

La puntuación de Performance de Impulsa aumentó de 77 a 88, es decir, 11 puntos. El LCP disminuyó de 3,1 s a 1,8 s y el TBT disminuyó de 660 ms a 460 ms. El CLS se mantuvo en 0. El FCP y el Speed Index aumentaron ligeramente en esta ejecución, por lo que no todas las métricas mejoraron.

En la captura posterior todavía aparecen oportunidades pendientes: entrega de imágenes (ahorro estimado de 141 KiB), árbol de dependencias de red, latencia de solicitud del documento y recursos que bloquean el renderizado. Por ello, no se afirma que todas las advertencias hayan sido eliminadas.

### 5.4 Comparación de puntajes

Las capturas muestran las ejecuciones originales y no se deben sustituir por resultados estimados: GoFundMe [42 puntos](capturas/09.1-lighthouse-gofundme-completo.png) y [43 puntos](capturas/08.1-lighthouse-gofundme-performance.png); Impulsa [77 puntos iniciales](capturas/11.1-lighthouse-impulsa-completed.png), [81 en otra ejecución](capturas/10.1-lighthouse-impulsa-performance.png) y [88 después de las mejoras](capturas/12-lighthouse-impulsa-final.png).

| Categoría | GoFundMe original | Impulsa inicial | Impulsa después |
| --- | ---: | ---: | ---: |
| Rendimiento | 42 | 77 | 88 |
| Accesibilidad | 100 | 100 | 100 |
| Buenas prácticas | 73 | 96 | 96 |
| SEO | 100 | 100 | 100 |

La comparación más directa para medir el efecto de las modificaciones es Impulsa inicial frente a Impulsa después, porque corresponde al mismo clon antes y después de aplicar cambios. La comparación entre GoFundMe e Impulsa sirve como referencia, pero no demuestra por sí sola que una plataforma sea mejor que la otra: son sitios distintos y pueden cargar contenidos, recursos y funcionalidades diferentes.

**Limitaciones de la medición:** Lighthouse puede variar entre ejecuciones por la caché, conexión, extensiones y estado del navegador. En las capturas de ambos sitios aparecen advertencias sobre extensiones de Chrome; en GoFundMe también se advierte sobre datos almacenados en IndexedDB. Para una comparación más controlada, conviene repetir ambas pruebas en modo Mobile, en incógnito, sin extensiones y con la misma configuración.

**Evidencia disponible:** las capturas originales de GoFundMe y las mediciones iniciales y finales de Impulsa ya están guardadas en `docs/capturas/`. Se conservaron sus nombres reales para que los enlaces apunten a los archivos existentes.

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | La página de inicio presenta una franja informativa superior, una navegación principal y una llamada a la acción para iniciar una recaudación. | [01-inicio.png](capturas/01-inicio.png) |
| 2 | El bloque principal de inicio usa un título de gran tamaño, texto de apoyo y un botón central para guiar la acción del visitante. | [01-inicio.png](capturas/01-inicio.png) |
| 3 | La navegación agrupa las opciones por intención: donar, recaudar fondos, consultar Giving Funds y conocer información de la plataforma. | [01-inicio.png](capturas/01-inicio.png) |
| 4 | El menú `Donate` despliega categorías y recursos para encontrar campañas o apoyar causas. | [02.2-navegacion-funcionesdonated.png](capturas/02.2-navegacion-funcionesdonated.png) |
| 5 | El menú `Fundraise` ofrece orientación, consejos, categorías e ideas para organizar una recaudación. | [02.3-navegacion-funcionesfundraise.png](capturas/02.3-navegacion-funcionesfundraise.png) |
| 6 | La sección de descubrimiento muestra campañas mediante tarjetas con imagen, título, ubicación aproximada, progreso y monto recaudado. | [02.1-navegacion.png](capturas/02.1-navegacion.png) |
| 7 | El detalle de campaña prioriza la imagen y la historia, con un resumen de recaudación en una columna lateral. | [03.1-campaña.png](capturas/03.1-campaña.png) |
| 8 | El resumen lateral muestra porcentaje de avance, monto recaudado, meta, número de donaciones y acciones de donar/compartir. | [03.1-campaña.png](capturas/03.1-campaña.png) |
| 9 | La página de campaña incluye una sección de actualizaciones con fecha, texto e imágenes relacionadas. | [03.2-campaña-updates.png](capturas/03.2-campaña-updates.png) |
| 10 | El flujo observado presenta las opciones `Give once` y `Monthly`; la modalidad mensual modifica la presentación de las cantidades sugeridas. Esta captura se documenta como análisis y no como pantalla a recrear. | [04.3-donaciones-pagomensuales.png](capturas/04.3-donaciones-pagomensuales.png) |
| 11 | Se muestran montos sugeridos y un importe personalizado. La selección activa se distingue visualmente. No se recreará el proceso de pago. | [04.1-donacion.png](capturas/04.1-donacion.png) |
| 12 | El flujo observado incluye una opción de propina voluntaria separada del importe de la donación. Se registra solo como característica analizada. | [04.1-donacion.png](capturas/04.1-donacion.png) |
| 13 | La captura del formulario muestra métodos de pago y opciones de privacidad; por la regla del ejercicio, estos elementos no deben reproducirse en el clon. | [04.2-doanciones-pagosopciones.png](capturas/04.2-doanciones-pagosopciones.png) |
| 14 | Elements muestra `lang="en-US"`, `__NEXT_DATA__`, recursos `/_next/static/...` y `next-route-announcer`, indicios del uso de Next.js. | [05-devtools-elements.png](capturas/05-elements.png) |
| 15 | Console registra una solicitud de cuenta con respuesta 401 y advertencias/errores de servicios externos. La captura no basta para atribuir todos los mensajes a fallos de la aplicación. | [06-devtools-console.png](capturas/06-console.png) |
| 16 | Network registra 284 solicitudes, 2,0 MB transferidos y 21,9 MB de recursos, además de varios tipos de recursos y algunas solicitudes fallidas. | [07-devtools-network.png](capturas/07-network.png) |
| 17 | Lighthouse registró 43 puntos de rendimiento en una ejecución y 42 en otra; en la ejecución de 42 también se observaron accesibilidad 100, buenas prácticas 73 y SEO 100. | [ejecución 43](capturas/08.1-lighthouse-gofundme-performance.png), [ejecución completa 42](capturas/09.1-lighthouse-gofundme-completo.png) |

## 7. Tres problemas del original abordados en mi versión (H1.3)

A partir de las oportunidades que mostró Lighthouse en GoFundMe, se aplicaron tres grupos de mejoras en Impulsa. Son medidas de optimización implementadas en el código del clon; no significa que todas las auditorías de Lighthouse hayan quedado completamente resueltas.

1. **Peso y entrega de imágenes.** Las imágenes del clon usan `srcset` y `sizes` para que el navegador pueda elegir una variante adecuada al ancho disponible. Las URL de Unsplash solicitan formato automático y calidad 75. Las imágenes fuera de la primera vista utilizan `loading="lazy"` y `decoding="async"`. Esto aborda la oportunidad de mejorar la entrega de imágenes que aparece en GoFundMe y también en las primeras mediciones del clon. La auditoría final todavía estima un ahorro adicional de 141 KiB, así que la optimización es parcial y puede continuar.

2. **Descubrimiento y prioridad del contenido principal.** En la portada y el detalle de campaña se utiliza `preload` para la imagen principal, `fetchpriority="high"` y `preconnect` al host de imágenes. Los scripts locales se cargan con `defer`, para no bloquear el análisis inicial del HTML. Estas decisiones buscan que el navegador descubra antes el contenido principal y reduzca trabajo que retrase la primera presentación. La captura final aún muestra oportunidades relacionadas con LCP request discovery, dependencias de red y recursos que bloquean el renderizado; por eso no se afirma que hayan desaparecido.

3. **Estabilidad del diseño y navegación accesible.** Las imágenes declaran `width` y `height`, y los contenedores tienen proporciones o dimensiones reservadas para reducir cambios de posición durante la carga. Además, se agregó un foco visible con `:focus-visible` para enlaces, botones y campos. El CLS de Impulsa fue 0 tanto en la línea base como después de las mejoras, mientras que GoFundMe registró 0,127 en las ejecuciones observadas. El resultado de CLS del clon se mantuvo en 0; no se atribuye una reducción de CLS al cambio porque ya estaba en 0 antes.

### 7.1 Evidencia del antes y después en Impulsa

| Indicador | Antes | Después |
| --- | ---: | ---: |
| Performance | 77 | 88 |
| Accessibility | 100 | 100 |
| Best Practices | 96 | 96 |
| SEO | 100 | 100 |
| First Contentful Paint (FCP) | 0,9 s | 1,1 s |
| Largest Contentful Paint (LCP) | 3,1 s | 1,8 s |
| Total Blocking Time (TBT) | 660 ms | 460 ms |
| Cumulative Layout Shift (CLS) | 0 | 0 |
| Speed Index | 0,9 s | 1,1 s |

La puntuación de Performance de Impulsa aumentó de 77 a 88 (+11 puntos). El LCP disminuyó 1,3 segundos y el TBT disminuyó 200 ms. El CLS se mantuvo en 0. El FCP y el Speed Index aumentaron 0,2 segundos en esta ejecución; por tanto, no todas las métricas mejoraron. Las mediciones pueden variar según caché, extensiones y condiciones del navegador.

**Evidencia:** [Lighthouse original de GoFundMe (42)](capturas/09.1-lighthouse-gofundme-completo.png), [línea base de Impulsa (77)](capturas/11.1-lighthouse-impulsa-completed.png), [métricas iniciales](capturas/11.2-lighthouse-impulsa-completo-analisis.png) y [Lighthouse final de Impulsa (88)](capturas/12-lighthouse-impulsa-final.png).

### 7.2 Pendientes para cerrar la historia

- Repetir Lighthouse en condiciones controladas, preferiblemente en modo incógnito, sin extensiones y con la misma configuración para cada ejecución.
- Revisar las oportunidades restantes de entrega de imágenes, árbol de dependencias, latencia del documento y recursos que bloquean el renderizado.
- Completar las inspecciones pendientes de Elements/Computed, Fetch/XHR y Application indicadas en las secciones anteriores.
- Guardar capturas específicas de las tres pantallas a 375 px y 1280 px en `docs/capturas/`.
