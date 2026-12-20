# Iglesia Adventista Eta · Instalación y uso

Esta versión se publica desde GitHub con Netlify Functions y Netlify Blobs. El sitio existente sigue funcionando hasta que decidas desplegar el proyecto. Conserva una copia privada de la versión anterior y de los cambios que solo tengas en tu teléfono.

## 1. Preparar el sitio

1. Usa un repositorio **privado**. Descomprime el proyecto y coloca su contenido en la raíz. Deben quedar juntos netlify.toml, package.json, package-lock.json y las carpetas public, privado, pruebas y netlify. Retira el index.html antiguo de la nueva publicación. No subas credenciales. Si el repositorio fue público, asume que su historial pudo copiarse.
2. Prueba primero en un sitio de ensayo de Netlify conectado a esa rama. Para conservar el enlace y el QR originales, publica después en el sitio de siempre. El almacenamiento de cada sitio es independiente. Los cambios de prueba no pasan al otro sitio.
3. Netlify debe usar la raíz del proyecto, el comando npm test y la carpeta de publicación public. La configuración se incluye en netlify.toml. Nunca publiques la raíz, la carpeta privado ni el ZIP como sitio estático. La portada la sirve una función.
4. En la configuración de Netlify, agrega las variables de entorno para producción con acceso desde Functions. Usa valores distintos para las pruebas. Vuelve a desplegar después de cambiar variables.

| Variable | Valor |
|---|---|
| ETA_ORIGIN | Dirección exacta sin barra final. Para tu sitio actual usa https://adventistchurch.netlify.app |
| ETA_ADMIN_SECRET | Contraseña nueva, aleatoria, de 32 caracteres alfanuméricos o más. Guárdala en tu gestor de contraseñas. El panel se bloquea si tiene menos de 24 caracteres. |
| FB_PAGE_ID | ID numérico confirmado por el administrador de la página de Facebook. Los enlaces del archivo y de la web difieren. |
| FB_PAGE_TOKEN | Token de la página autorizado por Meta para leer sus publicaciones. Verifica los permisos correspondientes, incluido pages_read_engagement cuando corresponda. |
| FB_VERSION | Versión admitida por la aplicación de Meta, con formato vNN.N. |
| YVP_APP_KEY | Clave de YouVersion Platform con autorización para mostrar la RVR1960, versión 149. Comprueba el acceso, los requisitos de atribución y el uso permitido antes de habilitarlo. |

Solo las primeras dos variables son necesarias para el panel. No envíes las claves por chat. Revisa los límites y el consumo de cada proveedor antes del despliegue.

## 2. Administrar

Abre /panel en el dominio configurado por HTTPS. Usa el usuario admin y tu contraseña nueva. En una ventana privada, cierra todas las pestañas privadas al terminar. La autenticación HTTP puede conservarse después de salir de la pantalla. Es un acceso compartido de administrador, sin cuentas individuales ni segundo factor. El PIN anterior ya no sirve. Cámbialo donde lo hayas reutilizado.

En Identidad y Portada puedes cambiar nombre, foto e icono. En Inicio puedes ocultar botones o añadirlos. Revisa Enlaces, especialmente WhatsApp Oración, el correo, las ofrendas y el boletín. El número de ejemplo se dejó vacío y WhatsApp permite elegir destinatario. Confirma el correo de oración con la iglesia antes de usarlo. Elige Publicar cambios y revisa la página principal en otro dispositivo. El límite de publicación es de 3,6 MB incluyendo imágenes. Si otra persona guardó antes, vuelve a abrir el panel y repite tu cambio.

Los datos publicados se guardan en el almacén eta-v1, clave config. Tienen prioridad sobre privado/inicial.json. Guarda una copia del registro antes de cambios importantes. Volver a una versión anterior del código no restaura los datos guardados. La interfaz pública y sus imágenes siguen siendo copiables. La autorización, la escritura y la sincronización se ejecutan en el servidor.

## 3. Anuncios

La función anuncios consulta cada hora, al minuto 17, el apartado Anuncios de https://sdaetachurch.com/ y las publicaciones de la página autorizada. Se puede ejecutar manualmente desde la sección de funciones de Netlify. Mira la última lectura correcta en Fuentes y publicación. Los miembros ven las novedades al abrir o recargar la app.

- Web. Importa el listado de texto de Anuncios, hasta 15 elementos. No interpreta carteles, imágenes ni PDF. Si cambia la estructura, revisa privado/fuentes.mjs. Antes de la primera lectura se muestra una copia inicial identificada.
- Facebook. Entre las 25 publicaciones más recientes toma hasta 6 de los últimos 30 días con #Anuncio, #Anuncios o un inicio como «Anuncio:». Publica automáticamente el texto y su enlace. Usa esas marcas solo en avisos públicos en español. Renueva el token cuando sea necesario. Sin credenciales no importa publicaciones.
- Los avisos manuales se suman desde Eventos y Anuncios. Se eliminan coincidencias textuales simples entre fuentes. Si una fuente falla, se conserva su última lectura, que podría quedar desactualizada.

## 4. Biblia y comprobación final

En Palabra o Conéctate abre el lector, selecciona un libro y cambia de capítulo. El teléfono recuerda la referencia. Sin autorización, sin conexión al proveedor o si falla la consulta, hay un enlace al mismo capítulo en Bible.com. El texto completo no está incluido para uso sin conexión. Palabra Diaria conserva sus textos RV1909 identificados por separado.

En el equipo de desarrollo usa Node.js 22, npm ci y npm test. Las pruebas locales simulan almacenamiento y APIs. Tras desplegar verifica en una sesión nueva que /panel solicita credenciales, /privado/panel.html no se publica y el enlace público sigue abriendo Inicio. Prueba publicar un cambio, sincronizar los anuncios, leer Juan 3 y abrir el QR en otro teléfono. No se han probado credenciales reales ni una instalación nativa en iPhone.

## Referencias

- [Netlify Functions](https://docs.netlify.com/build/functions/overview/) y [almacenamiento](https://docs.netlify.com/build/data-and-storage/netlify-blobs/)
- [Ejecuciones programadas](https://docs.netlify.com/build/functions/scheduled-functions/)
- [Meta Graph API](https://developers.facebook.com/docs/graph-api/)
- [YouVersion Platform](https://developers.youversion.com/api-usage)
