# Rediseño del índice de IAModa y laboratorio de caída (26-dic-2026)

## Qué se pidió

«El probador 3D sigue siendo una mierda y quiero un diseño totalmente distinto a Aurora. Rehaz
todo con todo lo aprendido en las skills de las últimas semanas y crea un curso corto pero potente
para ayudar con la IA a la moda y patronaje.»

## Qué se hizo

- `index.html` **reescrito entero** (no parche): fuera Aurora y sus clases `nz-`; el index ya no es
  un plan de 12 sesiones, es el **curso corto** en cuatro tardes con cuatro entregas (patrón
  imprimible · prenda simulada · ficha con coste · campaña y pasaporte).
- **Diseño nuevo**: papel crema `#EFE8D9`, tinta `#17130E`, rojo de sastre `#B2372B`, azul de
  patrón `#2C527A`; Bodoni Moda (display), IBM Plex Sans (texto), IBM Plex Mono (medidas); filetes,
  marcas de registro en las cuatro esquinas de la ficha, cero tarjetas redondeadas, cero sombras.
- **Laboratorio de caída** (sustituye al probador geométrico): malla cosida al maniquí y solver PBD
  con flexión bicuadrática, 4 tejidos, 3 medidas (cintura, largo, vuelo), patrón 2D en sector
  anular con cotas y rótulos, tirón con puntero, órbita propia, pinza.
- `tools/probar_taller.mjs` nuevo (prueba real en Chrome headless con SwiftShader).
  `tools/medir-pagina.mjs` deja de esperar `.nz-navbar` (Aurora) y espera fuentes propias.
- README y este doc actualizados.

## El probador arreglado: cómo y por qué

El anterior era geometría parametrizada (lathe + tubos): «pliegues» = senoidal sobre el radio.
No había física, así que la lana y la seda daban lo mismo y no se podía tirar de la tela.

Ahora:

- **Malla cerrada** `72 × nY` con la cintura fijada (fila 0) y costura circular (`% nT`).
- **Cuerpo elíptico** (`scale SX 1.18, SZ 0.88`); colisión y métricas en la métrica normalizada.
- **Restricciones PBD**: estiro `k = 1`, sesgo `k = 0.14`; **flexión** explícita bicuadrática
  `a = kDobla · ∇²(∇²p0 − ∇²p)` (`kDobla`: lana 2400, denim 950, lino 260, seda 12).
- **Trampa aprendida**: el «muelle de flexión» naif `a = k(∇²p0 − ∇²p)` tiene el signo/operador
  mal: colapsaba la falda hacia dentro (vueloSim −2,7 cm y 15 pliegues en lana). El operador
  correcto es el bicuadrático (fuerza = −∇E con E = ½‖∇²p − b‖²), y con él los valores ordenan
  bien: lana ancha y pocas arrugas, seda estrecha y muchas.
- **Métricas** medidas sobre la malla tras reposo (700 pasos de 1/120 s): lana 5,36 cm de vuelo
  simulado y 7 pliegues; denim 4,73 / 10; lino 4,27 / 14; seda 4,02 / 14.
- **Patrón 2D = sector anular real** derivado de las mismas cifras: `r1 = wt·L/(wb−wt)`,
  `r2 = r1 + L`, arco de cintura rojo, hilo azul, cota de largo, rótulos `cintura 76`, `largo 72`,
  `bajo 177`, `×2`. Con vuelo 0 dibuja rectángulo.
- **Controles**: los `radio` y `range` disparan `input` (pinta patrón y valores) y `change`
  (recolgada). Cambiar tejido recolga solo. `#btnRecolgar` recolgada.

## Pruebas

- `probar_taller.mjs`: 0 errores JS; seda con ≥4 pliegues más que lana y ≥15 % de vuelo distinto;
  `tirar` engancha (`enTiron = 936`) y suelta (`−1`); slider a vuelo 0 ⇒ patrón rectángulo
  (`viewBox 0 0 66 100`) y cintura 104 ⇒ tela válida. Salida: `TODO OK`.
- `medir-pagina.mjs 320,360,390,768,1024,1440`: 0 desbordes (antes la nav desbordaba a 320–390;
  se arregló con `flex-wrap` y tipografía reducida).
- Capturas revisadas con `vision_analyze` (portada, programa, laboratorio desktop y móvil, 1440 y
  390): corregidas la cota «largo 72» que se cortaba, la pista del 3D que pisaba la base del
  maniquí (ahora arriba), la ambigüedad 74/76 (la leyenda ya dice «76 cm (74 + 2 de holgura)»),
  el número de sesión (lleva «sesión» debajo) y marcas de registro en 4 esquinas.

## Nota

Se eliminó del index el plan de 12 sesiones, las 5 demos y las 32 fichas: el usuario pidió un
curso **corto**. El material viejo vive en el historial git (`912b011` y anteriores).
