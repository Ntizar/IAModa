# Herramientas de tela y referencia (24-dic-2026)

Tres herramientas evaluadas para las sesiones de **simulación y fitting (05)** e **imagen (07)**.
Lo que sigue está comprobado en la VM, no copiado del README de cada repo.

## 1 · FormFabric — patronaje + costura + drape, gratis y local

- Repo: <https://github.com/nodemode-dev/formfabric> · Apache-2.0 · NodeAgentc, Inc. · v0.64.0
- Escritorio/web en macOS, Linux y Windows (`./formfabric` → `http://localhost:5380`, backend solo en 127.0.0.1:8380).
- **Patronaje**: paneles en milímetros con entrada numérica, pinzas, piquetes, línea de hilo,
  margen de costura y comprobación de costura en vivo; intercambio DXF-AAMA.
- **Costura y drape**: costuras costura con costura, pliegues, fruncidos, cremalleras, botones,
  pespunte, elásticas; solver Rust `ffb-sim` (VBD + implícito) y GPU opcional `ffb-gpu` (wgpu:
  Metal, Vulkan, DX12). Presets `fast / normal / quality / final` (más Neural, NeDO, descarga aparte).
- **Cuerpos**: CC0 MPFB2, con articulación dentro de rangos humanos, refit y re-drape.
- **Export**: OBJ, FBX, glTF/GLB, USD, Alembic, MDD, PC2; proyecto nativo `.ffbrc`.
- **Agentes**: 255 comandos de motor en un solo registro; la ventana, un script de Python
  (`./formfabric py script.py`) y un servidor MCP (`./formfabric mcp`) usan los mismos.
  Flujo típico: `pattern_get` → `pattern_draw_panel` / `sew_segment` → `sim_reset` → `sim_step`
  (60-120 frames asientan una muestra) → `sim_state` → `export_run`.
- **Avisos que ellos mismos documentan** (`.docs/wiki/Draping-and-the-Solver.md`): el contacto
  propio puede ser inestable en prendas cosidas; `untangle` viene apagado; con presets
  `fast`/`normal` un tubo tenso se escapa de la pierna en ~1 s; cero penetraciones no se alcanza.
  Es v0.64 y en obras: sirve para docencia y para decidir, no para aprobar un fit.
- **Por qué importa**: es la alternativa libre a Marvelous Designer / CLO en el aula, sin cuenta
  ni nube, y con automatización real (Python + MCP).

## 2 · ThreadFit — motor de tela en WebAssembly, medido aquí

- Repo: <https://github.com/ycwdjb599-hub/ThreadFit> · **MIT solo el código**; los assets de ejemplo
  (vestido AC03, cuerpo, texturas, movimiento, colisiones) son **solo de estudio local**:
  redistribución o uso comercial exige permiso del autor.
- Dos caras en el navegador: `cut.html` (corte a mano alzada sobre 9 tejidos) y `run.html`
  (probador con maniquí, falda + abrigo + cintas, viento, carrera/frenada/giro, capas y contactos).
- Copia local: `~/Projects/threadfit/ThreadFit-main` (173 MB, zip de `main`).
- **Medido en la VM** (Node 24.22, Python 3.14):

  | Prueba | Resultado |
  |---|---|
  | `node examples/ac03/replay.cjs` | PASS · 41 bloques · 18 recursos · 1500 ticks |
  | `node examples/ac03/study.cjs` | PASS · 6,2 s · falda 16,2 mm media / 54,6 máx (calma vs 5 m/s) · abrigo 1,4 / 16,5 · cintas 17,5 / 36,5 · 0 pares en intersección |
  | Probador servido en loopback (`node examples/ac03/serve.cjs 8817`) y abierto en Chromium headless | Renderiza cuerpo vestido; **0,91 ms de CPU por paso** (presupuesto 60 Hz = 16,7 ms); 1 fps porque la VM no tiene GPU (SwiftShader) |

- **Cómo se integra**: runtime C con `ThreadFit.h` (162 líneas), ejemplo con adaptador propio
  (`examples/ac03/driver.cjs`, 261 líneas); para una prenda nueva hacen falta patrón, zonas de
  anclaje, mapping control→display, proxies de colisión y movimiento. No recompilar nada para
  usar los demos: reempaquetar WASM con Python 3.12, recompilar con Zig 0.13.0.
- **Decisión (24-dic)**: entra como demo viva en la web sustituyendo los sliders de rigidez/viento,
  **con patrón y avatar propios** (partiendo del cuerpo paramétrico del probador) para no depender
  de los assets AC03, que no son comerciales.

## 3 · anotherhandref — referencia de pose, pliegue y luz

- Web: <https://anotherhandref.art/> · gratis, sin cuenta, sin backend; export PNG y pose en JSON
  (local en el navegador); modo cámara con MediaPipe para sacar la pose de la mano.
- Tres modos: **Tops / Bottoms / Hands**. Poses (de pie, manos en cadera, sosteniendo, alcance,
  brazo arriba, giro, cuclillas…), ropa (camisa, abrigo, plumífero, falda, falda plisada, pantalón),
  corte hombre/mujer, ajuste slim/regular/holgado, manga larga/corta, desabrochar, rigidez,
  pliegues, redrape y tirar de la tela. Luz Rembrandt, lateral, frontal, cenital, contrapicado,
  contraluz con azimut/elevación/intensidad/ambiental/rim; notan y line art; FOV tele/wide,
  ortográfica, rejilla, fondos.
- Hecho con three.js (WebGL2); las prendas se cortan de piezas planas, se cosen y se simulan.
- Procedencia: *reconstrucción libre inspirada en HandRef (<https://handref.top/>) de moayuisuda,
  hecha con asistencia de IA*. Sin repo ni licencia publicada: **se usa, no se copia**.
- **Decisión (24-dic)**: se usa tal cual en clase (ficha en la pestaña Imagen).

## 4 · ClothLab 3D — estudio de referencia con packs para ControlNet

- Repo: <https://github.com/aronhy/clothlab-3d> · demo: <https://aronhy.github.io/clothlab-3d/>
- **Licencia propietaria** (`LICENSE`, 24-dic-2026): «ver el repositorio o usar la demo no concede
  licencia para copiar, bifurcar, modificar, replicar, reempaquetar, sublicenciar ni vender, en
  todo o en parte, con o sin ánimo de lucro». Se usa la demo y se aprende de la idea; **no se copia
  código, prendas ni shaders**. El maniquí viene de MakeHuman/MPFB2 (CC0).
- 105 estrellas en 4 días (creado el 20-dic). Three.js + solver **XPBD** propio en el navegador
  (`src/cloth-engine.js`, 1.407 líneas): subpasos, restricciones de distancia y flexión, colisión
  propia con hash espacial, viento en vórtice, cámara lenta, colisionador del cuerpo por cortes
  orientados (`MannequinCollider`: 36 cortes × 24 sectores), costuras que se desatan
  (`RibbonTail`), cortes con poda de triángulos y pila de deshacer.
- 9 prendas y 10 tejidos definidos en procedimental (`src/garments.js`, 1.849 líneas), capa de
  medias translúcidas, motor de pose de 20 huesos con 6 poses, seguimiento de mano con MediaPipe
  (`vendor/mediapipe`), import local de OBJ/GLB/GLTF, enlaces compartibles.
- **Lo que de verdad nos enseña** (`src/creator-export.js`, 541 líneas): el export **multi-pasada
  alineado al píxel en ZIP** — `Studio RGB` + PNG transparente + **profundidad (depth_controlnet)**
  + **normal (normal_controlnet)** + wireframe + metadatos de cuerpo y cámara. Es la forma
  correcta de alimentar ControlNet sin pedirle a la IA que adivine la silueta.
- Verificado: la demo carga en Chromium headless (maniquí con pañuelo de seda translúcido, panel
  de Wardrobe & FX, 168 cm · 51 kg · 86-60-90) — renderizado por software aquí, con GPU en un
  portátil va fluido.
