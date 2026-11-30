# Sprint 1 · Ingeniería inversa

Aquí va tu recreación de 3 pantallas del sitio de referencia (historia H1.2), en
**HTML, CSS y JavaScript puro**, sin TypeScript ni frameworks.

1. Estudia el sitio con DevTools y documenta lo que encuentres en `docs/ingenieria-inversa.md`.
2. Las tres pantallas del prototipo son `index.html`, `campana.html` y `donar.html`.
3. Usa tu propia marca: nombre, logo, colores e imágenes tuyos.
4. Verifica que se vea bien a 375 px (teléfono) y a 1280 px (computador).
5. Para verla en vivo, abre esta carpeta con la extensión Live Server de VS Code.

Desde el Sprint 2 el producto se construye en `src/` con TypeScript.


## Mejoras de rendimiento y estabilidad (H1.3)

- Imágenes con `srcset`, `sizes`, formato automático de Unsplash y calidad 75.
- Carga prioritaria de las imágenes principales y carga diferida de imágenes fuera de la primera vista.
- Dimensiones intrínsecas y proporciones CSS para reservar espacio y reducir cambios de diseño.
- CSS y JavaScript conservan carga local; JavaScript utiliza `defer`.
- Se añadió foco visible para navegación con teclado.

Las imágenes siguen alojadas en Unsplash; la optimización de entrega depende de que el servicio externo responda con el formato solicitado.


## Aclaración sobre la tercera pantalla

`donar.html` es un formulario de aporte simulado diseñado para la marca Impulsa. No reproduce el checkout, los métodos de pago ni una pantalla de pago de GoFundMe y no procesa cobros reales. Se utiliza para demostrar la interacción del prototipo con HTML, CSS y JavaScript puro.

La marca, el logotipo tipográfico, los textos, la paleta y la composición visual del clon son propios. Las capturas del flujo de donación de GoFundMe en `docs/capturas/` son evidencia del análisis de referencia, no recursos reutilizados en la interfaz.
