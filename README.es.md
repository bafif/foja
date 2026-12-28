<div align="center">

<img src="apps/web/public/favicon.svg" alt="" width="72">

# Foja

**Tu CV en Typst, sin escribir código.**<br>
[English](README.md) · [Abrir el editor](https://bafif.github.io/foja/) · [Instalar](#instalar) ·
[Guía de uso](docs/guide.es.md)

</div>

Completás formularios y al lado ves la salida real de [Typst](https://typst.app), que se actualiza mientras escribís.
Un mismo banco de entradas alimenta varios perfiles: el CV para un puesto de programación y el de docencia salen de
los mismos datos. Todo corre en tu navegador, sin cuentas y sin servidor.

<p align="center"><img src="apps/web/public/screenshot.jpg" width="720" alt="El editor de Foja: a la izquierda los
paneles, en el medio el formulario de una entrada y a la derecha la vista previa del CV, con esa entrada remarcada y
el indicador que dice que el CV entra en una página."></p>

## Por qué Foja

- **Un banco, un CV por tipo de trabajo.** Cada entrada se escribe una vez y se marca como imprescindible, normal o
  extra; cada perfil elige sus secciones del banco, y su largo (corto, normal, completo) decide qué entra.
- **Una página, sin adivinar.** La vista previa dice si el CV entra y tiñe lo que se pasa. «Ajustar a una página»
  achica el perfil de a un paso, en un orden fijo, y un solo deshacer lo vuelve atrás.
- **Nueve estilos, y los tuyos en Typst.** Legajo, Banda y Minimal; Claustro, Recto y Llano para los sistemas de
  selección, una columna de texto en el orden en que se lee, que un test comprueba en el PDF; Arco, Rótulo y Portada
  para un CV corto. «Editar en Typst» copia cualquiera en un estilo tuyo.
- **Traé la plantilla que te guste.** Una plantilla de CV en Typst o en LaTeX se lee con reglas fijas, sin IA: su
  contenido de ejemplo pasa a ser un perfil y su aspecto un estilo, después de un formulario donde revisás qué
  argumento es cada campo.
- **Exportá a lo que te pidan.** PDF, JPG, Word, Typst, LaTeX, Markdown y JSON Resume, todos del mismo perfil y
  solo con lo que muestra; o todos los perfiles y tus datos de una vez. JSON Resume también se importa.
- **Tu CV queda con vos.** Typst compila en tu navegador, el proyecto vive ahí y en los archivos que exportás, y el
  sitio no se conecta a nada más que a sí mismo. Funciona sin conexión, se instala como app y está en español y en
  inglés.

## Instalar

No hace falta instalar nada: abrí [bafif.github.io/foja](https://bafif.github.io/foja/). Para tenerlo como app, con
su ícono y sin conexión:

- **En la computadora**, instalalo con el botón de instalar de Chrome o de Edge.
- **En Android**, en Chrome: «⋯ → Instalar como app» en el menú de Foja.
- **En iPhone y iPad**, en Safari o Chrome: «Compartir → Más → Agregar a inicio». Si tu CV vive en un iPhone, instalalo:
  iOS borra lo que guardó un sitio cuando pasa una semana sin abrirse, salvo que esté en la pantalla de inicio.

También hay una [línea de comandos](packages/cli/README.es.md) en npm, `npm install -g @bafif/foja`, y una
[app de escritorio](docs/guide.es.md#la-app-de-escritorio), todavía sin publicar (ver [Estado](#estado)).

## Cómo se usa

1. **Abrí el editor** y empezá con el ejemplo (un CV real con tres perfiles), con una de las personas inventadas, con
   un proyecto vacío o con un archivo de Foja o de JSON Resume.
2. **Cargá tus entradas** en «Datos»: datos personales, contactos, habilidades y el banco de trabajos, estudios y
   proyectos.
3. **Armá un perfil por tipo de trabajo**: su texto, sus secciones, su estilo y su largo, hasta que el indicador diga
   que entra en una página.
4. **Exportá** (Ctrl+E) al formato que te pidan, y cada tanto exportá tus datos como JSON para tener una copia fuera
   del navegador.

Todo el editor, paso a paso, está en la [guía de uso](docs/guide.es.md).

## Estado

- **Editor web:** en línea, en computadoras y celulares. En el celular se prueba con un teléfono emulado en Chromium;
  falta la prueba completa en un Android y un iPhone de verdad.
- **Exportaciones:** Word y LaTeX salen igual de largos que el PDF en seis de los nueve estilos. Arco y Rótulo salen con
  la disposición de Legajo, y Portada con la de Minimal, así que su largo puede cambiar. Word se comprueba abriéndolo en
  LibreOffice, todavía no en Microsoft Word.
- **App de escritorio:** los paquetes de Linux se arman y están probados, y van en la
  [página de releases](https://github.com/bafif/foja/releases). Los instaladores de Windows y macOS todavía no los
  probó nadie, así que no se ofrecen: ahí, instalá la web.
- **Línea de comandos:** en npm, como [`@bafif/foja`](https://www.npmjs.com/package/@bafif/foja). La versión 0.1.0
  salió antes que lo último del editor: su Word y su LaTeX todavía pueden pasarse unas líneas del PDF.

¿Algo no anduvo, o falta algo? [Abrí un issue](https://github.com/bafif/foja/issues/new?template=problema.yml) o, sin
cuenta de GitHub, usá el [formulario de contacto](https://bafif.github.io/#contacto) de mi página. Lo que sigue está en la
[hoja de ruta](ROADMAP.es.md).

## Más documentación

- [Guía de uso](docs/guide.es.md): perfiles, estilos, plantillas importadas, exportaciones, celulares y la app de
  escritorio.
- [Cómo escribir un estilo](docs/templates.es.md): qué recibe un estilo de Typst y qué funciones auxiliares tiene.
- [Temas de la interfaz](docs/themes.es.md): un tema propio, como archivo JSON o desde un script.
- [Modelo de seguridad](docs/security.es.md): qué puede hacer un proyecto, un estilo, una plantilla o un tema de otra
  persona.
- [Línea de comandos](packages/cli/README.es.md): `foja build`, `validate` e `import`.
- [Desarrollo](docs/development.es.md): la estructura del repositorio, los contenedores, los tests, el deploy y las
  versiones de escritorio.
- [Cómo está pensada](docs/design.es.md): para qué está Foja, sus principios y las decisiones de fondo con su porqué.
- [Hoja de ruta](ROADMAP.es.md): qué viene, en orden, qué falta probar y dónde se va a publicar.
- [cvgen](cvgen/README.es.md): donde empezó Foja, el CV de su autor como datos y sus generadores en Python (a través
  de LaTeX) y en C.

## Licencia

GPL-3.0. Ver [LICENSE](LICENSE).
