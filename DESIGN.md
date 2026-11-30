# Design

<!-- impeccable:design-schema 1 -->

## El mundo: el cartel del pabellón

El cartel de partido pegado con cinta en la puerta del pabellón. Tinta plana sobre papel,
tipografía condensada sin miedo al tamaño, filetes gruesos y cero efectos.

Se niega a dos cosas a la vez: al panel de SaaS deportivo (fondo oscuro, foto de atleta con
degradado, acento neón, contadores animados) y a su opuesto previsible, el editorial crema con
serif. La ficha de un jugador se trata como el cartel que anuncia el partido del sábado.

## Color

Tinta racionada por función. Un color, un significado. Nunca decoración.

| Token | Valor | Para qué |
|---|---|---|
| `--wh-paper` / `paper` | `#F4F1E8` | Fondo de página. El papel del cartel. |
| `--wh-paper-deep` / `paper-deep` | `#E8E3D5` | Segundo plano: bandas de datos, estados hover. |
| `--wh-ink` / `ink` | `#13110E` | Texto, filetes, campos de tinta. 16,7:1 sobre papel. |
| `--wh-ink-soft` / `ink-soft` | `#55504A` | Texto secundario. 7,1:1 sobre papel. |
| `--wh-red` / `hot` | `#C62B17` | **Acción y disponibilidad.** Botones primarios, estado disponible, cifras de paso. 4,95:1 sobre papel en ambos sentidos. |
| `--wh-red-deep` / `hot-deep` | `#A32413` | Hover de la acción. |
| `--wh-blue` / `official` | `#17325E` | **Estructura e institución.** Bandas de sección, sello de verificado, el campo del club. 11,2:1 con papel encima. |

El rojo se eligió a `#C62B17` y no más vivo porque por encima de ese valor no llega a 4,5:1 contra
el papel, y entonces el texto normal sobre botón rojo deja de ser legible. La restricción de
contraste decidió el tono, no el gusto.

Prohibido en este mundo: degradados, cristal, desenfoques, sombras de color, bordes redondeados
grandes. La profundidad se declara con filete, nunca con sombra.

## Tipografía

- **Display: Big Shoulders Display**, variable, autoalojada en `/public/fonts`. Versales,
  `letter-spacing: -0.015em`, `line-height: 0.92`. Es la voz del cartel. Clase `.wh-display`.
- **Rótulo: la misma cara** en peso 700 con `letter-spacing: 0.06em` para bandas de sección,
  etiquetas y botones. Clase `.wh-band`.
- **Texto y datos: Archivo**, variable, autoalojada. `font-feature-settings: 'tnum'` global.
- **Cifras**: siempre tabulares, clase `.wh-figures`. Altura, edad, categoría y métricas no bailan
  al cambiar de valor.

Ninguna de las dos está en la lista de caras sobreexpuestas. Se sirven desde el propio dominio,
sin llamada a Google Fonts.

## Composición

- **Las bandas de sección** son el rótulo del cartel: tinta plana de borde a borde del contenedor,
  versales condensadas a la izquierda y la acción de la sección a la derecha.
- **Las rejillas se dimensionan por el contenido que hay**, no por el que cabría: una, dos o tres
  columnas según el número de elementos, y las estrechas van centradas. Tres columnas con dos
  tarjetas dejan un hueco que se lee como un fallo de carga.
- **Las tarjetas tienen altura completa con el pie anclado abajo**, así que las filas casan.
- **La ficha-cartel**: cada perfil es un cartel pequeño con cabecera, nombre en display, filas de
  datos con filete entre ellas y pie con el estado. Tiene dirección propia: es lo que se lee y lo
  que se manda por WhatsApp.
- **La rejilla se enseña**: filetes de 2 y 4 píxeles como estructura visible, no disimulada.
- Secciones separadas por filete de 4 píxeles, no por aire.

## Movimiento

Un único momento autorizado: `.wh-ink-pull`, una pasada de rasqueta (`clip-path` de derecha a
izquierda, 0,55s, ease-out exponencial) sobre las bandas de sección al cargar. Respeta
`prefers-reduced-motion`. No hay más animación en la página.

## Superficies del navegador

La selección de texto y la barra de desplazamiento visten el mundo: selección en rojo sobre papel,
pulgar en tinta suave sin redondeo.

## Reglas de contenido

- Ninguna cifra ni afirmación que los datos no sostengan. Una métrica por debajo de 10 no se pinta.
- Los iconos son dibujados (lucide), nunca emoji.
- En portada no aparecen menores ni perfiles sin nombre completo.
