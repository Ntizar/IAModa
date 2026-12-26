# IAModa — IA para moda y patronaje

Curso corto de IA aplicada a la moda y al patronaje, en una sola página.

**Web:** https://ntizar.github.io/IAModa/

`index.html` es el curso entero: portada, programa de **cuatro sesiones con cuatro entregas**
(patrón imprimible, prenda cosida y simulada, ficha con coste, campaña y pasaporte), un
**laboratorio de caída en 3D** que funciona de verdad en el navegador y las fuentes. Diseño propio
sobre papel crema (Bodoni Moda + IBM Plex), **sin Aurora**.

## Abrir

Doble clic en `index.html` o:

```bash
start index.html
```

Necesita red para las fuentes (Google Fonts) y para `three.min.js` (jsDelivr, `three@0.160.0`, UMD).
Si no hay Three o no hay WebGL, el laboratorio lo dice y el patrón 2D sigue funcionando.

## Verificar antes de entregar

```bash
# 0 errores JS, la física distingue tejidos, tirar de la tela engancha, los controles recalculan
CHROME_BIN=... node --experimental-websocket tools/probar_taller.mjs index.html

# 0 desbordes a 320…1440 (sale con 1 si algo desborda)
CHROME_BIN=... node --experimental-websocket tools/medir-pagina.mjs index.html 320,360,390,768,1024,1440

# capturas por sección (PNG, sin depender del scroll)
node --experimental-websocket tools/capturar.mjs index.html 1440 ./cap portada,programa,laboratorio,metodo,fuentes
```

`probar_taller.mjs` usa Chrome headless con SwiftShader (`--use-angle=swiftshader
--enable-unsafe-swiftshader`). El gancho de prueba es `window.__taller`
(`pausar()`, `reposar(n)`, `tejido(id)`, `datos()`, `puntoTela()`, `enTiron()`).

## Estructura del documento

| Sección | Qué contiene |
|---|---|
| Portada | titular, ficha del curso (4 × 90 min, qué llevas) y accesos |
| Programa | 4 sesiones: qué sabrás, qué te llevas, con qué herramienta |
| Laboratorio | falda cosida en 3D con física + patrón 2D acotado + controles |
| Método | 3 reglas: el oficio manda, si no se rompe no se aprende, la tela decide |
| Fuentes | GarmentCode, NeDO, Blender, Cloth Lab, CatVTON/IDM‑VTON, ESPR |

## Laboratorio de caída (el probador)

Un **solver de posición incremental (PBD)** propio, dentro de la página (~350 líneas de JS):

- **Cuerpo**: maniquí de sastre con `LatheGeometry` a partir de una tabla (y, radio) derivada de la
  cintura, escalado elíptico (`SX 1.18`, `SZ 0.88`). Sin brazos ni cabeza, sobre mástil y base.
- **Patrón → tela**: la tela es una malla cilíndrica/elíptica `72 × nY` cuyo radio y altura salen
  de las mismas medidas que dibuja el patrón 2D: cintura + 2 cm de holgura, largo, vuelo radial.
  La fila superior queda fijada a la cintura; hay costura cerrada (anillo con `% nT`).
- **Restricciones**: estiro (vecinos, con holgura) `k = 1`; sesgo (diagonales) `k = 0.14`.
  **Flexión** bicuadrática explícita: `a = k_Dobla · ∇²(∇²p0 − ∇²p)`, con k_Dobla por tejido
  (lana 2400, denim 950, lino 260, seda 12 s⁻²). Colisión elíptica con el cuerpo y suelo.
- **Tejidos**: lana 620, denim 380, lino 180, seda 85 g/m². Cambiar de tejido reconstruye la tela
  (se vuelve a colgar), igual que hacían las demos de NeDO y GarmentCode.
- **Medida**: «vuelo simulado» = radio medio del bajo (métrica elíptica normalizada) − radio de
  cintura de la tela, en cm; «pliegues» = máximos locales del radio del bajo suavizado 1‑2‑1 por
  encima de la media; masa = gramaje × área del trapecio del patrón.
- **Patrón 2D**: sector anular real (radio interior `r1 = wt·L/(wb−wt)`, `r2 = r1 + L`), con
  arco de cintura en rojo discontinuo, hilo en azul, cota de largo y rótulos; si vuelo = 0 es
  rectángulo. Los mismos números en pantalla: p. ej. cintura 76 cm (74 + 2), largo 72, vuelo 16,
  bajo 177 cm.
- **Interacción**: arrastrar sobre la tela la sujeta (pin por PBD, rayo→plano de cámara); arrastrar
  fuera gira la cámara (órbita propia, sin OrbitControls); rueda/pinza acercan.

Medido con `probar_taller.mjs` (reposo 700 pasos, 1/120 s cada uno): lana 5,36 cm de vuelo y 7
pliegues; denim 4,73 y 10; lino 4,27 y 14; seda 4,02 y 14. Diferencia lana↔seda: 25 % de vuelo y
el doble de pliegues, reproducible y sin errores JS.

Aviso honesto: es un solver didáctico propio, no NeDO. No hay GPU NVIDIA en la VM; las cifras de
NeDO del curso son las de sus autores (`docs/2026-12-26-nedo-garmentcode.md`).

## Curso de agentes

Dentro de este repositorio vive el **Curso Mastermind**: 14 módulos para montar un agente de IA
(Hermes + NaN + GitHub) y ponerlo a llevar clientes, almacén, pedidos, redes y web, con una
sastrería como caso real.

- Curso: https://ntizar.github.io/IAModa/curso/
- Fuente: `curso/contenido/*.md` · se regenera con `python3 curso/scripts/build.py`
