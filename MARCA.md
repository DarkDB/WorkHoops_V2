# Marca WorkHoops — qué está hecho y qué tienes que generar tú

## Lo que ya está hecho (no necesitas generarlo)

**El símbolo.** La W de Big Shoulders Display, la propia tipografía de la marca, recortada en
blanco sobre chip rojo. No es una imagen generada: es el contorno real del glifo, así que escala
sin perder nada y es coherente con los titulares de la web.

| Archivo | Para qué |
|---|---|
| `public/brand/simbolo.svg` | Rojo con la W en papel. El principal. |
| `public/brand/simbolo-tinta.svg` | Negro con la W en papel. Sobre fondos claros de mucho color. |
| `public/brand/simbolo-papel.svg` | Papel con la W en tinta. Para estampar sobre rojo. |
| `public/brand/simbolo-1024.png` | 1024 px para redes y perfiles. |
| `public/brand/simbolo-tinta-1024.png` | Versión en negro. |
| `public/brand/simbolo-papel-1024.png` | Versión en papel. |
| `app/icon.svg`, `app/icon.png`, `app/apple-icon.png` | Favicon y icono de iOS, ya enganchados. |

**El logotipo completo** es el símbolo seguido de la palabra WORKHOOPS en Big Shoulders Display,
versales, peso 700. Está construido en la propia web, no en una imagen, para que siempre esté nítido.

**Por qué no te pido un prompt para el logo:** los generadores de imagen no dibujan texto fiable.
Una W con el trazo mal cerrado en el favicon es un defecto permanente. La tipografía la pone la
tipografía.

## Reglas para cualquier imagen que generes

Esto no es negociable si quieres que las imágenes no desentonen:

- **Dos tintas sobre papel.** Rojo `#C62B17` y negro `#13110E` sobre crema `#F4F1E8`. El azul
  `#17325E` solo si hace falta una tercera. Nunca más de tres tintas en la misma imagen.
- **Tinta plana, nada de degradados.** Ni resplandores, ni cristal, ni sombras de colores, ni
  luces de neón, ni bokeh.
- **Estética de serigrafía de cartel**: grano de impresión, registro ligeramente desplazado,
  tramas de medio tono gruesas. Como un cartel pegado en la puerta de un pabellón, no como una
  foto de stock corporativa.
- **Baloncesto español de verdad**: pabellón municipal, parquet gastado, canastas de exterior en
  pista de barrio, gradas vacías, bolsas de deporte. Nada de NBA, nada de focos de arena
  americana, nada de jugadores con aspecto de anuncio de bebida isotónica.
- **Sin texto dentro de la imagen.** El texto lo pone la web encima, con la tipografía correcta.
  Si el generador mete letras, está mal generada.

## Prompts

### 1. Imagen para compartir en redes (la que sale al pegar el enlace)

Tamaño **1200 × 630**, PNG. Guardar en `public/og/portada.png`.

> Flat two-colour screenprinted poster illustration, brick red #C62B17 and near-black ink on warm
> cream #F4F1E8 paper. A Spanish municipal basketball court seen from a high corner: worn parquet
> with painted lines, a simple backboard and hoop, empty bleachers. Heavy halftone dot texture,
> visible print grain, slight off-register ink edges. Flat shapes, no gradients, no glow, no
> lighting effects. Bold graphic poster style, 1970s sports screenprint. No text, no letters, no
> logos. Composition with generous empty space in the upper left third.

El hueco arriba a la izquierda es a propósito: ahí va el titular.

### 2. Fondo para la cabecera de secciones interiores

Tamaño **1600 × 600**, PNG. Guardar en `public/og/cabecera.png`.

> Flat two-colour screenprint texture, brick red #C62B17 ink on warm cream #F4F1E8 paper. Abstract
> composition of thick diagonal court lines and a fragment of a painted free-throw arc, cropped
> very close. Heavy halftone grain, visible paper fibre, slight ink misregistration. Entirely flat,
> no gradients, no shadows, no glow. Bold minimal sports poster graphic. No text, no letters.

### 3. Plantilla de Instagram para anunciar una oferta

Tamaño **1080 × 1350**, PNG. Guardar en `public/og/plantilla-oferta.png`.

> Flat screenprinted sports poster background, warm cream #F4F1E8 paper with a solid brick red
> #C62B17 band across the bottom third and near-black ink details. Halftone dot texture, print
> grain, slight off-register edges. Empty centre with room for large type. Flat colour only, no
> gradients, no photographic lighting. 1970s European sports poster. No text, no letters, no logos.

### 4. Retratos de relleno para fichas sin foto

Tamaño **600 × 600**, PNG, cuatro variantes. Guardar en `public/brand/silueta-1.png` … `-4.png`.

> Flat two-colour screenprint silhouette of a basketball player, near-black ink on warm cream
> #F4F1E8 paper, seen from the chest up, anonymous with no facial features, strong graphic shape.
> Heavy halftone texture and print grain. Completely flat, no gradients, no shading, no glow.
> Bold poster silhouette. No text.

Cuatro variantes con posturas distintas: de frente, de perfil, botando y con el balón en la cadera.

## Cuando las tengas

Déjalas en las rutas de arriba y dímelo. Las engancho yo a la web, que hay que conectarlas a los
metadatos de compartir y a los puntos donde faltan fotos.

## Lo que NO quiero que generes

- Logotipos o iconos con letras.
- Fotos realistas de jugadores reconocibles.
- Nada que parezca una app de fitness: cuerpos brillantes, neón, fondos oscuros con destellos.
- Escudos de clubes que no existen: cualquier escudo en una imagen se va a leer como un cliente
  real y eso es inventarse una referencia.
