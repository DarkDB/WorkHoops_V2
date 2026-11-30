# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tres audiencias, con pesos muy distintos en la realidad medida (nov 2026):

- **Jugadores y entrenadores de base, amateur y semi-profesional** en España y LATAM. Llegan solos por búsqueda orgánica ("trabajo de base", "empleo baloncesto") y por redes. Son el lado que funciona: 110 usuarios registrados, 70 perfiles públicos con al menos la mitad relleno. Escriben desde España, México, Venezuela, Colombia y Argentina.
- **Clubes españoles de Tercera FEB, autonómicas y cantera.** Es el lado que falta: 1 club verificado y 2 ofertas abiertas en toda la plataforma. Dato confirmado por el fundador: **no son digitales**. No contestan al email ni a Instagram, pero publican en sus propias redes que buscan jugadores. No se comportan como compradores de software.
- **Clubes de LATAM.** Hipótesis abierta del fundador: podrían ser más accesibles digitalmente que los españoles. Sin datos todavía.

## Product Purpose

Que un jugador o entrenador de baloncesto no profesional tenga una ficha pública seria, y que un club pueda ver quién está disponible sin pagar, sin registrarse y sin aprender nada.

Éxito a corto plazo: que las ofertas de clubes reales dejen de ser cero. Hoy el inventario de talento existe (70 perfiles) y el de ofertas no (2 abiertas, la última publicada el 17 de septiembre de 2026).

## Positioning

Los competidores (Eurobasket.com, Powerside, Scouting4U, EuroProBasket) apuntan al baloncesto profesional e internacional, con base de datos de pago. WorkHoops cubre el escalón que ninguno cubre: **el baloncesto español no profesional**, gratis para el talento.

Consecuencia del hecho de que los clubes no sean digitales: la plataforma no puede depender de que un club se registre para dar valor. **Las páginas tienen que funcionar como un enlace que alguien pega en un WhatsApp o un DM** y que el que lo abre entiende en segundos, sin cuenta.

## Operating Context

- Categorías reales en España: Primera FEB, Segunda FEB, **Tercera FEB (hasta 2024/25 se llamaba Liga EBA; el nombre antiguo sigue vivo en la calle)**, ligas autonómicas y provinciales, y cantera (Mini, Infantil, Cadete, Junior).
- La temporada manda: el mercado se mueve en verano y en la ventana de invierno, pero hay bajas y lesiones todo el año.
- El contacto real ocurre fuera de la web: Instagram, WhatsApp y teléfono.
- El fundador juega y dirige en un equipo amateur desde 1998. La autoridad de la marca es la de alguien que está en el pabellón, no la de una startup.

## Capabilities and Constraints

- Next.js 14, Prisma sobre PostgreSQL, NextAuth, Stripe, Resend. Desplegado en Vercel, dominio workhoops.com.
- Perfiles públicos de jugador y entrenador, listado de talento con filtros, ofertas, candidaturas, shortlist e invitaciones para clubes, blog de recursos y SEO programático (121 URLs).
- `/publicar` permite escribir una oferta sin cuenta; la cuenta se pide al publicar.
- Un perfil aparece en el listado público con `isPublic` y al menos 50% de relleno. **El porcentaje de completado no discrimina**: perfiles con solo un nombre de pila y sin biografía marcan 100%.
- Hay menores de edad registrados con ficha pública que incluye ciudad, altura y peso. Decisión abierta: si deben aparecer en el listado público para visitantes sin cuenta. Hoy ya no aparecen en la portada.

## Brand Commitments

- **El nombre WorkHoops es lo único fijo.** Color, logotipo, tipografía y lenguaje visual son libres (decisión del fundador, 30 nov 2026).
- Registro: Matadepera, Barcelona. Contacto: hola@workhoops.com.
- Gratis para jugadores y entrenadores; la primera oferta del club, también.
- Nada de afirmaciones que los datos no sostengan: es una regla de producto, no de estilo, después de limpiar la web de cifras infladas y de reclamos caducados.

## Evidence on Hand

Medido en producción el 29-30 de noviembre de 2026: 46 oportunidades publicadas en el histórico, 2 abiertas, 1 club verificado, 111 usuarios, 70 perfiles públicos, 0 candidaturas en las ofertas abiertas, 6 artículos de blog (el último de enero de 2026).

## Open Decisions

- **Modelo de negocio sin decidir.** El fundador se inclina por dejarlo gratis hasta tener uso real y plantear después suscripción. Ideas suyas sin validar: producto digital, herramientas de gestión de club y equipo, y hacer webs para clubes. La web no debe prometer ningún plan de pago que no exista.
- **A quién priorizar.** Sin datos de tráfico todavía (no se ha consultado Vercel Analytics ni Search Console).
- **LATAM.** Se acepta y llega tráfico, pero no se ha diseñado para ello.
