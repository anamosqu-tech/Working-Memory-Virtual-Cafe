# Memoria de trabajo en una cafetería virtual

**Propuesta de investigación · Máster en Neurociencia**

Universidad Complutense de Madrid · Procedimientos Experimentales

[Protocolo y anexos A–C](docs/Procedimiento_Cafeteria_Virtual_Pilotaje.md) · [Word](docs/Procedimiento_Cafeteria_Virtual_Pilotaje.docx) · [Carta de 18 productos](docs/Carta_18_productos.csv) · [Matriz de 178 productos](docs/Matriz_cafeteria.html)

## Propuesta teórica

La carta provisional incluye seis categorías con tres productos cada una. La elección se apoya en estudios de consumo en el campus, el proyecto PROCOPE de la UCM y normas psicolingüísticas. La matriz se puede descargar y abrir en el navegador. Los datos del anexo I de Meilán y Díaz (2010) se aplican solo a las seis correspondencias directas de la carta. Tres son genéricas y nueve carecen de entrada.

El estudio prevé el audio integrado del visor y la espacialización del entorno según [Cucinella et al. (2026)](https://doi.org/10.2196/84893). La voz frontal del pedido y la presentación centrada de la llamada son adaptaciones propias. La selección definitiva, las grabaciones, la comprobación en Praat y el pilotaje se describen como trabajo futuro.

El estudio examina si una llamada telefónica reduce la precisión de un pedido actualizado en mayor medida cuando se comunica oralmente que cuando se seleccionan imágenes en un quiosco. La medida principal es el número de productos correctos al confirmar (0–4). Se registran por separado las adiciones y el tiempo de ejecución.

## Alcance de la demostración técnica

El [simulador de esta rama](index.html) conserva [12 imágenes y sus pedidos](pilotaje/estimulos.json). Envía el sonido a la salida seleccionada en el dispositivo. La espacialización dinámica, las 18 imágenes y las grabaciones definitivas quedan pendientes. Los archivos de la [demostración anterior](DEMO.md) son históricos. Ninguna de las dos versiones se ha validado con participantes.

### Probar en Mac

1. [Descargar la rama pilotaje en ZIP](https://github.com/anamosqu-tech/Working-Memory-Virtual-Cafe/archive/refs/heads/pilotaje.zip) y descomprimirla. El ZIP que se encuentra dentro es una versión histórica.
2. En la carpeta descomprimida, ejecutar `bash abrir.command` desde Terminal con Python 3 instalado. También se puede ejecutar `python3 -m http.server 8080 --bind 127.0.0.1` y abrir [la aplicación local](http://127.0.0.1:8080/).
3. Seleccionar un código del 1 al 64 y pulsar **Abrir sesión**. Sin archivos se usa la voz española del navegador. Se necesita una voz instalada. En este modo la duración del intervalo varía y no se reproduce ambiente. Usar solo para familiarización técnica.
4. En el visor, seleccionar su sistema de audio integrado. Al oír la señal, pedir en voz alta o seleccionar imágenes. Pulsar de nuevo para retirar una selección. Se puede confirmar con cualquier número de productos. Si hay llamada, contestar mientras se realiza el pedido.
5. Descargar el CSV. Al completar los 18 ensayos, usar **Codificar respuestas** para revisar el audio, marcar los productos finales del mostrador y registrar la participación telefónica. Guardar cada ensayo revisado y volver a descargar el CSV. Sin audio se necesitan anotaciones externas.

La sesión se recupera con el mismo código, navegador, perfil, dirección y puerto. Si se cambia de localhost a 127.0.0.1, se abre otro almacenamiento. Evitar pestañas simultáneas. Una recarga durante el ensayo obliga a repetir el ensayo en curso. Los completados se conservan en IndexedDB, sujeto al espacio y a la política de borrado del navegador.

## Diseño de la demostración

| Condición | Tarea | Interferencia |
|---|---|---|
| A | Mostrador | Sin llamada |
| B | Mostrador | Con llamada |
| C | Quiosco | Sin llamada |
| D | Quiosco | Con llamada |

Dos prácticas equilibradas, una con llamada. Después, cuatro bloques de cuatro ensayos. Las secuencias ABDC, BCAD, CDBA y DACB se cruzan con cuatro rotaciones de materiales, con cuatro códigos por combinación. Asignar los códigos al azar sin reemplazo. El orden de los pedidos dentro de cada bloque varía de forma reproducible. Las ocho preguntas rotan entre B y D.

Cada pedido contiene cuatro de seis categorías. Cada bloque incluye una sustitución en cada posición. Hay 10 u 11 apariciones por categoría en los 16 ensayos. La rotación iguala la exposición entre condiciones a nivel de grupo. La carta contiene 12 imágenes generadas, dos por categoría. Deben comprobarse el reconocimiento, la familiaridad y la dificultad. Quedan por equilibrar las frecuencias de productos individuales y por revisar si dos alternativas facilitan la sustitución.

## Audio y sincronización

En **Grabaciones y micrófono**, seleccionar juntos 46 archivos WAV locales. El [guion](pilotaje/guion.md) especifica los nombres. Recortar el silencio inicial y final, igualar intensidad y revisar inteligibilidad. Utilizar la misma hablante para los pedidos y una interlocutora estable para las preguntas. El ambiente debe poder repetirse sin discontinuidades.

En modo WAV se programan el pedido, 2 s de retención y el cambio. El intervalo común se fija provisionalmente a la duración de la pregunta más larga de las nueve, redondeada al alza a décimas. Cada pregunta termina en el inicio programado del pitido. Comprobar acústicamente las latencias reales del equipo y el ajuste del final de la voz. La presentación visual puede retrasarse respecto al reloj de audio.

El micrófono es opcional, requiere permiso del navegador y consentimiento específico. En los ensayos orales o con llamada se graba desde antes del pedido hasta la confirmación. Los audios quedan en el navegador y no se incluyen en el CSV. El desplazamiento de la señal en el audio es una estimación con el reloj de Web Audio. Validarlo antes de interpretar el solapamiento. La aplicación carece de control de acceso y copia segura de grabaciones. Antes de recoger datos reales hay que establecer custodia, acceso, conservación y eliminación y completar las autorizaciones.

## Datos

El CSV usa UTF-8 y punto y coma. Filtrar por `practica=0` para el análisis principal. Los índices de productos empiezan en 0 y siguen el orden de la carta por filas. Las respuestas orales pendientes quedan vacías. Cada producto correcto cuenta una vez. Las adiciones son las selecciones que exceden las coincidencias con el objetivo. La interfaz permite una unidad por producto.

Los tiempos se expresan en segundos. La señal, el inicio de pregunta y la confirmación se refieren al reloj de audio de la página. Las acciones, primera respuesta y límites de voz se expresan respecto al pitido. El tiempo de ejecución termina al confirmar. Para evaluar la coincidencia se registra una ventana de respuesta telefónica y se comprueba si intersecta el intervalo entre la primera acción y la confirmación. Las pausas internas pueden sobreestimar la coincidencia. Las categorías de llamada son contesta, no contesta, sin oportunidad, pendiente y no aplicable. La ausencia de marcas deja la coincidencia indeterminada.

## Verificación

Ejecutar `node --test tests/*.mjs` con Node 22 o posterior. Las pruebas incluyen las 64 asignaciones, los 18 pedidos, un reloj simulado, un fallo de escritura y la comparación del CSV tras una recarga simulada. La prueba adicional [en Chromium](tests/navegador.py) requiere un servidor local en 127.0.0.1 puerto 8080, Python con Playwright y Chromium instalado mediante Playwright. Ejecutar `python3 tests/navegador.py` desde la raíz. Utiliza audio y micrófono ficticios.

Pendientes de verificación presencial quedan el navegador, el visor WebXR con mandos, la latencia audiovisual, la inteligibilidad y la recuperación de registros en el equipo definitivo. Antes del piloto fijar el criterio de coincidencia y definir la falta de oportunidad. La comprobación de software no demuestra la validez experimental.

La [lista original de tareas](docs/Pendientes_Cafeteria_Virtual.md) y [la descripción anterior](DEMO.md) documentan el punto de partida en main. El prototipo anterior se conserva en demo.html.
