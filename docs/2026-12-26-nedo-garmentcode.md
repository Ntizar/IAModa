# Tela cosida: GarmentCode + NeDO (26-dic-2026)

Lo que la demo pública del 26-dic-2026 enseña y lo que comprobamos en la VM.
Va a las sesiones **03 (patrón como código)**, **05 (simulación y fitting)** y **08 (tejido: caída)**,
y a la pestaña «Simulación» del taller de herramientas (ficha nueva).

## La demostración

Hilo de X de @swapp19902
(<https://x.com/swapp19902/status/2136723442196263290>, 26-dic-2026, vídeo de 4 s):

> «The cloth solver is NeDO by @zhojyu, @AnkaHeChen, @milesmacklin and team. They did the hard
> part. The clothes are sewn from GarmentCode patterns.»

Texto leído en el vídeo (fotograma extraído con ffmpeg, 1440 px): dos figuras idénticas lado a
lado, perfil, con la misma prenda larga:

| Izquierda | Derecha |
|---|---|
| **Heavy wool · 620 g/m²** — cae recta, estructurada, casi sin pliegues | **Thin silk · 85 g/m²** — cae fluida, abierta, con pliegues suaves |

Mismo cuerpo, mismo patrón, mismo solver: lo único que cambia es el tejido. Eso es lo que entra
en el curso como lección de la sesión 05: **la caída es un dato del tejido**, no un adorno del render.

## Las dos piezas

### GarmentCode (el patrón)

- Repo: <https://github.com/maria-korosteleva/GarmentCode> · MIT · 603 ★ · activo (último push
  22-dic-2026). Página: <https://igl.ethz.ch/projects/garmentcode/>.
- Patrones paramétricos en Python (PyGarment): paneles, pinzas y costuras definidos en código y
  exportables a malla cosida. Es el «patrón como función» que ya enseña la sesión 03.
- Ya estaba en la ficha de **Patronaje** del taller, con alcance Industria (4).

### NeDO (el solver)

- Repo: <https://github.com/zhojyu/nedo> · **Apache-2.0** · 2.663 ★ · creado 27-nov-2026, último
  push 25-dic-2026. Página: <https://zhoujingyu.com/nedo/> · Paper: arXiv **2612.31513**
  (Neural Deformable Optimizer — Zhou, Zhou, Cao, Macklin, He Chen).
- Qué es: solver de tela **neural** que minimiza el potencial del Euler implícito con iteraciones
  aprendidas; **~110.000 parámetros**; entrenamiento **autosupervisado** (sin solver maestro).
- Coste de entrenamiento (README): **48 min 47 s** en una RTX 4090, 500.000 pasos, ~9-10 GB de
  VRAM, con **15 prendas** de una capa y 56 secuencias de movimiento.
- Rendimiento (página del proyecto): **más rápido que tiempo real** en un conjunto de dos capas
  de 45.000 triángulos en una GPU de gama media; vestido cosido de varias piezas
  (**rumba**, 29.500 triángulos) a **76,68 fps efectivos**; residual dos órdenes de magnitud por
  debajo de VBD y cuatro por debajo de Newton en el mismo tiempo de reloj; garantiza contacto
  **sin penetraciones**.
- Generaliza a lo no visto: prendas de varias capas, **costuras entre paneles** (unseen stitching
  energy), fractura y **elasticidad volumétrica** (bolas blandas, teteras, vigas con ratios de
  masa/rigidez 100:1).
- Integración: entrada = configuraciones YAML (`examples/configs/*.yaml`) con malla, cuerpo y
  parámetros de material; salida = rollout; `render_blender.py` exporta la animación a Blender.
- Requisitos: **Linux + GPU NVIDIA con CUDA 12** (`environment.yml`). Sin GPU no corre.
- También existe **TinyNeDO** (60 fps en WebGPU, multi-capa) y una librería WGSL; no se ha probado.

## Qué se añadió a la web (`index.html`)

- Sección nueva **01 «Lo que sabrás hacer al terminar»**: 17 capacidades en 4 paneles (A · B×2 · C),
  cada una con su sesión y su artefacto. Es el índice de aprendizajes del curso.
- El **plan** gana la columna «Podrás hacer» (frase corta por sesión) y la sesión 05 pasa a
  «Blender + opensew-2 · Cloth Lab · **NeDO (solver neural) sobre patrones de GarmentCode**».
- **Cadena** (eslabón 5), **demos**, **probador** y **ejercicio 1** cuentan la misma idea: patrón
  cosido, densidad/rigidez/fricción del tejido, comparativa **lana 620 g/m² frente a seda 85 g/m²**.
- **Taller → Simulación**: ficha nueva de **NeDO** (8 opciones): alcance Producir, aviso «GPU
  NVIDIA», «te lleva a» y «techo» honesto (investigación de este trimestre, 15 prendas).
- **Evaluación → riesgos**: el riesgo de hardware añade la GPU NVIDIA con CUDA; el kit base añade
  NeDO; el pie de fuentes cita el demo y el paper.

## Lo que NO está comprobado aquí

- **La VM no tiene GPU NVIDIA** (2 vCPU, sin CUDA): no se ha ejecutado `infer.py`. Las cifras de
  rendimiento son las publicadas por los autores (README y página del proyecto), no medidas aquí.
- El puente concreto **GarmentCode → NeDO** (pasar las costuras del patrón a las restricciones de
  costura del solver) es un trabajo de taller: el demo de @swapp19902 lo hace, pero no hay script
  publicado en ninguno de los dos repos. **Antes de dar la sesión 05 hay que montarlo y probarlo
  en un PC con NVIDIA** (el de casa tiene RTX 3060, 6-8 GB; los 9-10 GB son del entrenamiento,
  para inferencia debería bastar, a confirmar).
- Los assets del demo (cuerpos, prendas, movimientos) son de terceros (D-LAYERS, HOOD, Codim-IPC,
  Gaia, Newton): para clase se usan tal cual como demostración, no se redistribuyen.
