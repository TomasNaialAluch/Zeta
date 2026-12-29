# ZETA — Líneas de especias

En la sección **"Cómo puede ser"** del inicio, una línea de granos de especia recorre los tres formatos. Los divide, los une y pinta sus títulos a medida que se baja por la página.

## Qué se ve

- **Una especia por color.** Cada título tiene la suya:

  | Formato | Color | Especia |
  | --- | --- | --- |
  | Menú por pasos | amarillo (`oro`) | Cúrcuma |
  | Descontracturado | rojo (`rojo`) | Ají molido, con semillas |
  | Para muchos | verde (`verde`) | Orégano |

- **Una sola línea continua.** Nace junto al primer título, acompaña el ejemplo de cada formato, baja por el margen y cruza al siguiente.
- **Divide y une.** El cruce va de borde a borde de la pantalla, y ahí se mezclan la especia del formato que termina y la del que empieza.
- **Pinta los títulos.** Arrancan en blanco y toman su color de izquierda a derecha cuando la línea les pasa al lado.
- **En celular** la línea es más fina y pasa por encima del borde izquierdo de las fotos.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `components/home/SpiceLine.tsx` | Mide los formatos, arma el recorrido y dibuja los granos en un lienzo (`canvas`). |
| `components/home/Formats.tsx` | La sección. Marca con `data-spice-*` por dónde pasa la línea y define qué especia lleva cada color (`SPICE_ROW`). |
| `app/globals.css` | `.spice-title`: el pintado de los títulos. |
| `public/especias/granos.webp` | Los granos recortados (50 KB): una fila por especia, 24 granos por fila. |
| `assets-src/granos-especias.py` | Genera `granos.webp` a partir de las fotos de `public/especias/`. |

## Cómo ajustarla

En `SpiceLine.tsx`:

| Para cambiar | Tocar |
| --- | --- |
| Grosor y granos sueltos | Las tres líneas de `sprinkle`: el número final es cuánto se desparraman, y el de `random() <` es la cantidad. |
| Tamaño de los granos | `size`, dentro de `drop`. |
| Qué tan fina es en celular | `fine` (0.72). |
| A qué altura de la pantalla llega la línea al bajar | `window.innerHeight * 0.74`, en `target`. |
| Velocidad con la que se vuelca | `Math.max(700, … * 3.5)`, en `advance`. |

La velocidad con que se pinta el título es el `1.1s` de `.spice-title`, en `globals.css`.

### Cambiar una especia o sumar otra

1. En `assets-src/granos-especias.py`, editar `ROWS` (foto, color y cuánto del color de la foto se conserva). La forma del grano sale de `shape`, según el número de fila.
2. Desde la raíz del repo: `pip install pillow numpy` y `python3 assets-src/granos-especias.py`.
3. Si se agregó una fila, sumar su color a `SPICE_ROW` en `Formats.tsx`.

### Usarla en otra sección

`<SpiceLine />` va como último hijo de un contenedor `relative`. Cada bloque necesita:

- `data-spice-block={fila}` en el bloque
- `data-spice-column` en la columna de texto
- `data-spice-title` y la clase `spice-title` en el título
- `data-spice-bar` en el texto que acompaña la línea

## Casos especiales

- **Reducir movimiento** activado en el dispositivo: la línea y los colores aparecen completos, sin animación.
- **Si `granos.webp` no carga:** queda la barra lisa de color de antes y los títulos se pintan igual.
- **Si cambia el tamaño de la ventana:** la línea se vuelve a medir y conserva lo ya volcado.
- **Memoria:** el lienzo tiene un tope de 9 millones de píxeles (`MAX_PIXELS`).
- La línea es decorativa: los lectores de pantalla la ignoran y no tapa los clics.

## Probarla

```bash
npm install
npm run dev
```

Abrir http://localhost:3000 y bajar hasta "Cómo puede ser". Para volver a ver cómo se vuelca, recargar la página.
