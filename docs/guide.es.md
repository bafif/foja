# Guía de uso de Foja

*[English](guide.md) · Español*

Foja es un editor de CV hecho sobre [Typst](https://typst.app). Vos completás formularios; la vista previa que tenés al
lado es la salida real de Typst y se actualiza mientras escribís. Todo corre en tu navegador: tus datos no salen de tu
dispositivo. Está en <https://bafif.github.io/foja/>.

## Para empezar

Abrí el editor y elegí una de estas opciones:

- **Empezar con el ejemplo**: mi propio CV, con tres perfiles (programador, docente de matemática, física y electrónica,
  y técnico electrónico) armados con los mismos datos, para ver cómo está armado uno real. Se pasa de uno a otro en
  **Perfil**, arriba.
- **Más ejemplos, con personas inventadas**: para quien tiene poca experiencia. Camila, estudiante que busca su primera
  pasantía (Portada y Claustro); Julieta, cosmetóloga recién recibida (Arco y Recto); y Tomás, que terminó el secundario
  y busca trabajo en comercios (Rótulo y Llano). Cada uno trae dos perfiles: primero uno vistoso y después uno que los
  portales de empleo leen bien. También están en el menú **Proyecto**.
- **Proyecto vacío**: un CV en blanco.
- **Importar JSON**: un archivo `.foja.json` exportado desde Foja (tuyo, o una plantilla que alguien compartió), o un CV
  en [JSON Resume](https://jsonresume.org), el formato abierto que usan otras herramientas: sus trabajos, estudios,
  proyectos, premios, certificaciones y publicaciones pasan al banco de entradas, y queda un perfil con una sección para
  cada cosa; sus habilidades y sus idiomas, como grupos de habilidades. Una foto que esté en la web no se baja (Foja no
  se conecta a nada): se agrega a mano.

Tu trabajo se guarda en el navegador a medida que avanzás («Guardado» en el encabezado). **Ctrl+S** guarda en el
momento. Reemplazar el proyecto (nuevo, ejemplo, importar) guarda el que tenías abierto: **Proyecto ▾ → Proyectos
anteriores** muestra los últimos diez, con su nombre y su fecha, y abre cualquiera donde lo dejaste. Exportá tu proyecto
como JSON cada tanto, para tener una copia fuera del navegador.

**Proyecto ▾ → Versiones** guarda la historia del proyecto, si la activás: una instantánea cada vez que se guarda y las
versiones con nombre que guardes vos (por ejemplo, «Enviado a Acme» al mandar el CV). De cada una ves cómo se veía el
perfil y qué cambió desde entonces, campo por campo, y podés restaurarla: Ctrl+Z lo deshace, y lo que había queda
guardado como versión. Las instantáneas automáticas se ralean con el tiempo: de la última hora queda una cada 10
minutos; del último día, una por hora; del último mes, una por día, y de antes, una por mes. Las versiones con nombre
quedan hasta que las borrás. Quedan con el proyecto; cuando exportás tus datos, una casilla las
suma al JSON.

## Perfiles y el banco de entradas

Un proyecto tiene **un banco de entradas** (trabajos, títulos, proyectos) y **varios perfiles** que eligen de ahí: un CV
para un trabajo de programación y otro para un puesto docente pueden compartir las mismas entradas, cada uno con su
propio subtítulo, resumen, secciones y diseño. Si editás una entrada, cambia en todos los perfiles que la usan; el
formulario de la entrada te dice cuáles son.

- **Perfil ▾**, en el encabezado, cambia de perfil; **+ Nuevo perfil** y **Duplicar** crean más.
- **Datos**: datos personales y foto, contactos, grupos de habilidades y el banco de entradas. El domicilio es un
  contacto aparte de la ubicación: los perfiles nuevos no lo muestran hasta que lo marques.
- **Perfil**: el texto del perfil (subtítulo, resumen, qué contactos y habilidades muestra) y su **estilo y diseño**.
- **Secciones**: cada sección tiene bloques: una entrada del banco, un ítem (una viñeta con un encabezado opcional) o un
  párrafo. Arrastrá secciones y bloques para reordenarlos (o usá el asa con el teclado: Espacio, flechas, Espacio). Una
  sección puede ir en la barra lateral y puede ser *compacta* (entradas sin sus ítems, en letra chica).

Las fechas se cargan con selectores de mes; una entrada puede estar *en curso* o tener una *fecha única*. El texto
admite `**negrita**`.

## Estilos

**Estilo y diseño** muestra los nueve estilos de Foja, cada uno con una miniatura de tu CV:

- **Legajo** (el predeterminado): serif, el nombre en versalitas sobre una línea, una tarjeta en la barra lateral, las
  fechas en una columna propia.
- **Banda**: una franja de color con el nombre y la foto; una sola columna, sans-serif.
- **Minimal**: negro sobre blanco y mucho aire; el color, solo en el nombre.

Otros tres están hechos para los sistemas de selección (ATS) y los buscadores que leen CV para quienes reclutan:

- **Claustro**: el clásico. Serif, el nombre centrado con el contacto en una línea debajo, títulos de sección en
  mayúsculas sobre una raya, la institución arriba del cargo y las fechas.
- **Recto**: moderno y simple, sans-serif y alineado a la izquierda; títulos en mayúsculas del color de acento sobre una
  línea fina, el cargo y las fechas en un renglón, la institución debajo.
- **Llano**: el más sobrio y compacto; títulos en negrita del color de acento, cada entrada en un renglón con el cargo y
  la institución.

Los tres son una sola columna de texto, sin íconos ni texto en imágenes, con el contacto en el cuerpo (nunca en el
encabezado ni en el pie de Word), títulos estándar (el resumen bajo «Perfil», las habilidades bajo «Habilidades») y el
texto del PDF en el orden en que se ve, cosa que comprueba un test. Al elegir uno, el perfil queda con una columna, sin
foto y con el largo Corto (ver abajo), salvo que Corto deje el perfil sin entradas; todo se escribe en el perfil, así
que se ve y se cambia como cualquier otra opción.

Los últimos tres son para un CV corto, un primer empleo o una pasantía: reparten lo poco que hay para que la hoja se vea
llena y llame la atención. Donde va la foto, si no hay, muestran las iniciales.

- **Arco**: un panel de color a la izquierda con la foto en arco, el nombre grande en una serif negrita, el subtítulo y
  el resumen en una tarjeta suave, títulos sobre una línea fina.
- **Rótulo**: la foto en un círculo con un aro de color, el nombre grande y liviano en dos renglones, cada título sobre
  un rótulo de color, una línea fina entre las dos columnas.
- **Portada**: editorial, como una revista: el contacto arriba de lado a lado, el nombre muy grande en mayúsculas al
  lado de la foto, cada parte en una fila con su título a la izquierda, las habilidades en columnas al pie.

Debajo de los estilos, las opciones que respeta el estilo elegido: una o dos columnas, lado y ancho de la barra lateral,
forma de la foto, tipografía, tamaño, color, márgenes, espaciado, papel, formato de fecha y el idioma de las etiquetas
fijas (español, inglés, portugués).

**Editar en Typst** copia el estilo del perfil en un estilo propio y abre su código; **Nuevo estilo desde cero** arranca
de un esqueleto mínimo. Los errores aparecen arriba de la vista previa, que conserva la última versión que compiló bien.
Cómo escribir un estilo: [`templates.es.md`](templates.es.md).

## Importar una plantilla de Typst o de LaTeX

**Estilo y diseño → Importar una plantilla Typst o LaTeX** toma una plantilla de CV escrita en Typst o en LaTeX: un
`.typ` o un `.tex`, o un `.zip` o `.tar.gz` con sus archivos. Foja la lee con reglas fijas, sin IA: las funciones que
define, las que su contenido de ejemplo llama una y otra vez (cada llamada es una entrada), sus títulos (las secciones),
las viñetas debajo de cada llamada (los ítems) y su `#show: x.with(...)` (el encabezado). Después propone qué argumento
de cada macro es el cargo, el lugar, las fechas, una nota o los ítems, por el nombre del argumento (`title`, `company`,
`dates`, `institución`…) y por cómo es su valor (una fecha, un correo, una URL).

El formulario muestra cada argumento con su valor de ejemplo y el campo al que va, que podés cambiar; debajo, lo que va
a entrar. La misma correspondencia se usa dos veces:

- **los datos**: el contenido de ejemplo pasa a ser entradas del banco y un perfil nuevo, en el proyecto abierto o en
  uno nuevo;
- **el aspecto**: un estilo propio que guarda los archivos de la plantilla y llama a sus macros con los datos del CV; el
  perfil nuevo lo usa.

Los paquetes `@preview` no se bajan: si la plantilla usa alguno, subí un `.zip` que traiga su carpeta (con su
`typst.toml`), o importá solo los datos. La licencia de la plantilla queda junto al estilo. La línea de comandos hace lo
mismo con `foja import`.

Una plantilla LaTeX se lee igual: las macros que define (`\newcommand`, `\def`), las que su contenido de ejemplo llama
una y otra vez, sus `\section`, los `\item` debajo de cada llamada y la llamada antes de la primera sección (el
encabezado). Su aspecto es la plantilla misma: Foja escribe su `.tex` con el CV en lugar del contenido de ejemplo, a
través de las macros de la plantilla, y lo compila con LaTeX en el navegador: pdfLaTeX, o XeLaTeX para una plantilla que
elige sus fuentes por nombre (`fontspec`, `polyglossia` o `% !TEX program = xelatex`). La primera vez eso baja unos 21 MB
(19 MB para XeLaTeX) y tarda unos segundos; después un cambio se ve en uno o dos segundos, igual más lento que con Typst.
Hay un grupo de paquetes comunes (entre ellos los íconos de FontAwesome 5); LuaLaTeX no está, así que de algunas
plantillas se importan los datos pero no el aspecto. Para XeLaTeX, Foja trae Latin Modern: una fuente que la plantilla
pide por nombre y Foja no tiene aparece en **Estilo y diseño → Fuentes de la plantilla**, donde subís sus archivos
`.otf` o `.ttf` (bajados de donde se publica la fuente); quedan guardados con el estilo. Las fuentes que vienen en el
`.zip` de la plantilla se usan tal cual. La vista previa muestra las páginas de LaTeX sin el clic para editar ni las
marcas rojas de lo que se pasa; el PDF que se exporta es el de LaTeX, y la exportación a LaTeX es el `.tex` de la
plantilla, lleno, con sus archivos. La línea de comandos no tiene LaTeX: escribe ese `.tex` (`--format tex`) y no da
PDF.

## Qué entra en cada perfil

Cada entrada, ítem y habilidad del banco tiene una prioridad, que se marca una sola vez donde se escribe:
**Imprescindible**, **Normal** (la de siempre) o **Extra**. Después, cada perfil tiene un **largo**, en **Qué entra en
este perfil**, debajo del texto del perfil:

- **Corto** muestra solo lo imprescindible;
- **Normal** muestra lo imprescindible y lo normal;
- **Completo** muestra todo.

Debajo del largo, las **casillas** listan las entradas del perfil con sus ítems, y sus habilidades: tildado, lo que
entra. Lo que manda el largo va sin marca; una casilla que cambiás es una excepción de este perfil, marcada como tal, y
si la volvés a cambiar vuelve a la regla. El perfil puede tener además un **resumen corto**, que se usa con el largo
Corto (o siempre, o nunca, según **Resumen que usa**).

Cada perfil guarda su largo, sus excepciones y su resumen corto, y **Duplicar** los copia. Todas las exportaciones
del CV llevan las mismas entradas que el PDF. El ejemplo trae tres, cada uno con su estilo y su largo: programador (Legajo, Normal), docente de matemática,
física y electrónica (Claustro, Corto) y técnico electrónico (Banda, Completo).

**Ajustar a una página** compila el perfil y, mientras ocupe más de una página, lo achica de a un paso y en un orden
fijo: el largo un paso más abajo, después el resumen corto, después lo extra que las excepciones todavía muestran,
empezando por lo último. Nunca baja a Corto si eso deja el perfil sin entradas (primero marcá en el banco qué es
imprescindible). El resultado queda escrito en el perfil, y **Deshacer el ajuste** (o Ctrl+Z) lo vuelve atrás de una
vez.

## Una página

La insignia arriba de la vista previa te dice si el CV entra en una página y, si no, por cuántas líneas se pasa; las
partes que sobran se tiñen de rojo, y las secciones a las que pertenecen llevan un ⚠ en la navegación. Hacé clic en
cualquier parte de la vista previa para editarla.

## Exportar

**Exportar** (Ctrl+E) tiene cuatro partes, cada una con su botón:

- **Este CV**: un solo archivo, en el formato que elijas, para mandar.
- **Este perfil completo**: un `.zip` con el CV en todos los formatos y un JSON solo de ese perfil, que se abre en Foja.
- **Todos tus perfiles**: un `.zip` con una carpeta por perfil, cada una con todos sus formatos, y el JSON de tus datos.
- **Tus datos**: un JSON con todo lo que cargaste, para volver a importarlo o pasarlo a otro dispositivo. Es tu copia:
  tiene todos los perfiles y todos los contactos, así que no es para mandar. Con las versiones activadas, una casilla las
  incluye.

Lo que sale de las dos primeras lleva solo lo que el perfil muestra. Los formatos:

| Formato | Notas |
| :--- | :--- |
| PDF | El CV tal como lo ves. |
| JPG | Una imagen por página, a 72, 150 o 300 dpi. |
| Word (`.docx`) | Con el aspecto del estilo incluido del perfil, rehecho en Word, que no puede correr Typst. Un estilo propio sale como Legajo; Arco y Rótulo, con la disposición de Legajo, y Portada, con la de Minimal, cada uno con su color. Claustro, Recto y Llano van solo con párrafos, sin tablas, y las fechas en una tabulación en el margen derecho. Lleva adentro las fuentes de Typst, XCharter o Noto Sans. Tiene los espacios del PDF y corta cada línea donde la corta el PDF, así que es igual de largo, salvo en Arco, Rótulo, Portada y un estilo propio, que cambian de disposición. |
| Typst (`.zip`) | El estilo, lo que el CV muestra y las fuentes: compila con `typst compile` y se abre en typst.app. Es la única exportación que conserva tal cual un estilo propio. |
| LaTeX (`.zip`) | Con el aspecto del estilo incluido del perfil; un estilo propio sale como Legajo, y Arco, Rótulo y Portada, como en Word. Tiene los espacios y las líneas del PDF, así que es igual de largo, con las mismas excepciones que Word. Con LaTeX elegido, **Abrir en Overleaf** lo abre en overleaf.com para editarlo y compilarlo ahí (necesitás una cuenta de Overleaf; en la app de escritorio no está). |
| Markdown | Un CV en texto plano para un README o un formulario que acepta texto. |
| JSON Resume | El perfil en [JSON Resume](https://jsonresume.org), para otras herramientas y sus temas. Sus secciones son fijas: cada sección del perfil va a la que dice su nombre (experiencia, formación, proyectos, premios, idiomas…), y una de entradas que no coincide con ninguna, a la experiencia. Lo que no tiene lugar ahí, como una sección de fortalezas, Foja lo nombra al exportar; sigue en tus datos. |

Nombres en alfabetos no latinos: las fuentes incluidas cubren solo alfabetos latinos, así que por ahora los demás
alfabetos se ven como glifos faltantes.

## En el celular o la tablet

Foja también funciona en el navegador del celular, de a un panel por vez: **Secciones**, **Editar** y **Vista previa**,
que se cambian desde la barra de abajo, donde también está **Exportar**, al alcance del pulgar. Si el CV se pasa de una
página, **Vista previa** lo marca con un punto. Arriba quedan solo el perfil, deshacer, rehacer y **⋯**, que abre desde
abajo el resto: crear, duplicar o borrar un perfil, el proyecto, el idioma, la apariencia y la paleta de comandos.

- **Instalala como app.** En Android, en Chrome: **⋯ → Instalar como app** en el menú de Foja (o en el menú de Chrome →
  *Agregar a la pantalla principal*). En iPhone y iPad, en Safari o Chrome: **Compartir → Más → Agregar a inicio**, con
  «Abrir como app web» activado (en Chrome, Compartir está en la barra de direcciones; en Safari desde iOS 26, adentro
  de «•••»). **⋯ → Instalar como app** muestra los pasos para el navegador que estés usando. Se abre en pantalla
  completa, sin las barras del navegador, y funciona sin conexión.
- **En el iPhone, instalala si tu CV vive ahí.** iOS borra lo que un sitio guardó cuando pasa una semana sin abrirse,
  salvo que esté en la pantalla de inicio. La app de la pantalla de inicio tiene su propio almacenamiento, separado del
  del navegador: para llevarte un proyecto que empezaste en el navegador, exportalo como JSON e importalo en la app.
  Exportar el JSON cada tanto te deja una copia en cualquier caso.
- **Las exportaciones van a la hoja de compartir:** **Exportar → Preparar el CV → Compartir o guardar…** ofrece
  Guardar en Archivos y apps de correo y mensajería. Lo que el sistema no puede compartir (en Android, los archivos de
  Word y los `.zip`) se descarga como siempre.

## La app de escritorio

Foja también viene como app para Linux, Windows y macOS. Sus instaladores van en la [página de
releases](https://github.com/bafif/foja/releases) con cada versión, y el [estado del README](../README.es.md#estado) dice
si ya hay una. Es el mismo editor en una ventana propia: funciona sin conexión desde el principio, las exportaciones
abren el diálogo **Guardar como** del sistema y los links se abren en tu navegador.

- **Linux:** el `.deb` para Debian, Ubuntu y sus derivadas (`sudo apt install ./Foja_*.deb`), el `.rpm` para Fedora y
  openSUSE (`sudo dnf install ./Foja-*.rpm`), o el AppImage, que anda sin instalar: hacelo ejecutable (`chmod +x
  Foja_*.AppImage`) y abrilo.
- **Windows:** `Foja_…_x64-setup.exe` la instala para tu usuario, sin pedir administrador. El instalador no está
  firmado, así que Windows dice que no lo conoce: **Más información → Ejecutar de todas formas**.
- **macOS:** abrí el `.dmg` y arrastrá Foja a Aplicaciones; anda en Macs con Apple silicon o Intel y macOS 11 o
  posterior. Apple no la certificó (eso cuesta plata), así que la primera vez macOS no la abre: andá a **Ajustes del
  Sistema → Privacidad y seguridad** y tocá **Abrir igualmente** al lado del aviso sobre Foja.

La app guarda sus proyectos aparte de los del navegador: para pasar un proyecto de uno al otro, exportalo como JSON e
importalo. Todavía no se actualiza sola: instalá la versión nueva encima de la vieja, y tus proyectos quedan.

## Privacidad y almacenamiento

- Tu CV vive en este navegador (IndexedDB) y en los archivos que exportás. Foja lo manda afuera en un solo caso: cuando
  tocás **Abrir en Overleaf**, que lo lleva a overleaf.com. No hay cuentas.
- El editor funciona sin conexión una vez que lo abriste.
- Foja edita en una pestaña por vez, así dos pestañas nunca se pisan; una segunda pestaña te ofrece tomar el control.

## Contanos un problema

**Proyecto ▾ → Contanos un problema** (en el celular, en **⋯**) ofrece dos caminos: un formulario público en GitHub, con la
versión de Foja y tu navegador ya completos, o, sin cuenta, el formulario de contacto de mi página, que es privado.
Ninguno se lleva nada de tu CV: son links, y lo que mandás es lo que escribís ahí.

## Teclado

| Teclas | |
| :--- | :--- |
| Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y | deshacer, rehacer |
| Ctrl+S | guardar ahora |
| Ctrl+E | exportar |
| Ctrl+K | paleta de comandos: ir a cualquier panel, sección, entrada o perfil, o ejecutar una acción |
| Escape | cierra menús y diálogos |

En el editor de código del estilo, Tab indenta; Escape y después Tab te saca de ahí.

## Apariencia e idioma

**Apariencia ▾** cambia el tema de la interfaz (Papel y tinta, Neutro, Vivo, o uno que importes) y el modo claro u
oscuro. Cómo hacer un tema: [`themes.es.md`](themes.es.md).

La interfaz está en español y en inglés. Arranca en español si tu navegador tiene el español entre sus idiomas, y en
inglés si no; el selector de idioma del encabezado (también en la pantalla de bienvenida; en el celular, en **⋯**) la
cambia, y Foja se acuerda de lo que elegiste.

## Línea de comandos

`foja build my.foja.json` genera todos los perfiles en PDF; `--format` suma svg, typ, tex, md, json, jsonresume, docx o
all, y `foja import` trae una plantilla o un archivo de JSON Resume. Se instala
con `npm install -g @bafif/foja`; más en su [README](../packages/cli/README.es.md).