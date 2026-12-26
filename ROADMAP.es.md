# Hoja de ruta de Foja

*[English](ROADMAP.md) · Español*

Qué le falta a Foja, en orden, y por qué va así. Primero, lo que cuida el CV de quien la usa y lo que ayuda a quien
llega por primera vez. Después, lo que la lleva a más lugares. Cómo está hoy cada parte se cuenta en el
[estado del README](README.es.md#estado), y las decisiones de fondo, en [cómo está pensada](docs/design.es.md).

## Primero

1. **Volver siempre a tu CV.** Mirar un ejemplo, una plantilla u otro archivo y encontrar después el tuyo como estaba,
   sin tener que acordarse de exportarlo antes. Y si el navegador se queda sin lugar para guardar, decir qué pasa y
   ofrecer una copia.
2. **Compartir lo justo.** Que el `.zip` de Typst lleve el CV que se ve y no el resto del proyecto, y que el JSON se
   presente como lo que es: tu copia de respaldo.
3. **Importar más.** Plantillas de Typst con enlaces y comentarios adentro, copias que se abren aunque les falte un dato,
   y un aviso con lo que no se pudo traer.
4. **La ayuda, a mano.** Un enlace a la guía desde el editor y desde la portada, y los avisos de los formularios en el
   idioma de la interfaz.
5. **El domicilio, apagado de entrada.** Un perfil nuevo no lo muestra hasta que lo prendas.
6. **Una primera visita más liviana**, y una espera que diga cuánto falta mientras baja el compilador.

## Después

- **La línea de comandos, a la par del editor**: una versión nueva en npm, que además pregunte antes de reemplazar un
  archivo.
- **Las plantillas LaTeX, también sin conexión** en la versión web, como ya pasa en la app de escritorio.
- **La forma de la foto en Word**: redonda o con las puntas suaves, como en el PDF.
- **Word sin las fuentes incrustadas.** El archivo lleva adentro XCharter, convertida a TrueType, y Noto Sans. Un
  programa que no lea las fuentes que lleva tiene que seguir mostrando una serif parecida.
- **Archivos en la app de escritorio**: abrir y guardar proyectos como archivos, con su propio tipo de archivo, y que se
  actualice sola (salvo la de Flathub, que la actualiza Flatpak). Es la integración con el escritorio que pide Flathub.
- **Créditos completos**: una página con la licencia de cada biblioteca que usa Foja.

## Falta probar

Los tests automáticos corren en Linux, con un Chromium que emula el teléfono sin las mañas de Safari ni un menú de
compartir de verdad. Esto pide el aparato o la cuenta reales, y puede hacerse en cualquier momento:

- **Teléfonos**: en un Android con Chrome y en un iPhone con Safari y con Chrome, instalarla siguiendo los pasos que
  muestra la app, editar, exportar a través del menú de compartir y usarla sin conexión.
- **Microsoft Word**: abrir las exportaciones a Word, que hasta ahora se comprobaron solo en LibreOffice.
- **Overleaf**: probar «Abrir en Overleaf» con una cuenta. Los tests comprueban lo que se manda, pero interceptan el
  envío.
- **Windows y macOS**: instalar y abrir la app de escritorio con los instaladores, que ya se arman.

**Se puede ayudar.** Si la probás en alguno de esos lugares, contá cómo te fue en un
[issue](https://github.com/bafif/foja/issues/new?template=problema.yml): sirve tanto lo que anduvo como lo que no.

## Dónde se va a publicar

La web ya está en línea y se instala como app en computadoras y teléfonos. Cada canal nuevo se publica cuando lo que
lleva está probado; por qué se eligió cada uno está en
[cómo está pensada](docs/design.es.md#canales-de-distribución-gratuitos).

1. **La app de escritorio**, en GitHub Releases, una vez probados los instaladores. Después, AUR, un Flatpak compilado
   desde el código fuente con la postulación a Flathub, y SignPath Foundation para Windows cuando el proyecto califique.
2. **Microsoft Store**: la web empaquetada como MSIX con PWABuilder, desde una cuenta individual gratuita. El manifest ya
   tiene lo que PWABuilder pide y recomienda.
3. **Android**: el mismo shell de Tauri 2 compilado como APK, en GitHub Releases y, si califica, en F-Droid. En iPhone
   la app sigue siendo la web agregada a la pantalla de inicio.

## Límites conocidos

- Una plantilla LaTeX importada se ve en la vista previa sin el clic para editar ni las marcas de lo que se pasa de la
  página, y de las que necesitan LuaLaTeX se importan solo los datos.
- La línea de comandos no compila LaTeX: escribe el `.tex` lleno.
- Las fuentes incluidas cubren solo alfabetos latinos.

## A largo plazo

Un editor de Typst general, gráfico y en vivo, pensado alrededor de la libertad: juntás bloques (texto, listas,
entradas, imágenes, formas), los acomodás en la página y la plantilla los convierte en Typst. El CV es el primer
producto montado sobre esa idea. Los bloques con tipo del modelo de datos dejan la puerta abierta; hasta entonces todo
sigue enfocado en CV.
