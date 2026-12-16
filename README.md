# Memoria de trabajo e interferencia verbal en una cafetería virtual

**Ana Mosquero · Máster en Neurociencia · Universidad Complutense de Madrid**  
Práctica de Procedimientos Experimentales · Curso 2026–2027

¿Qué ocurre cuando alguien nos llama justo al ir a pedir y, además, tenemos que recordar un cambio de última hora? Este prototipo permite comparar el coste de la llamada al hacer el pedido en voz alta y al seleccionarlo en un quiosco.

**Alcance de la demostración.** Esta versión implementa cuatro categorías por pedido. La ampliación a seis categorías pertenece a la propuesta posterior. El repositorio contiene materiales y código de la tarea. No incluye resultados de participantes ni datos simulados.

## Cómo probar la tarea

1. Descarga el [ZIP del repositorio](https://github.com/anamosqu-tech/Working-Memory-Virtual-Cafe/archive/refs/heads/main.zip) y descomprímelo.
2. Con Python 3 instalado, abre una terminal en la carpeta que contiene `index.html` y ejecuta `python3 -m http.server 8080 --bind 127.0.0.1`. En macOS también puedes ejecutar `bash abrir.command`.
3. Abre [la cafetería en este equipo](http://127.0.0.1:8080/), usa auriculares y conserva el identificador aleatorio. Pulsa **Comenzar sesión** y después **Comenzar ensayo**.
4. Escucha el pedido y su modificación. Espera la señal antes de responder. Para explorar la interfaz basta con realizar los dos ensayos de práctica.
5. En el mostrador, confirma con la barra espaciadora y registra lo que has dicho. Durante la administración, esta anotación corresponde al experimentador. En el quiosco, selecciona las imágenes y confirma el pedido final.

La aplicación guarda las respuestas en el navegador cuando dispone de almacenamiento local. **Descargar CSV** exporta las filas guardadas. Utiliza códigos ficticios y evita introducir nombres. Para detener el servidor, pulsa Ctrl+C en la terminal.

## Ejemplo de actualización

En el ensayo A1 se pide una hamburguesa vegetal, patatas fritas, agua y una manzana. Después se sustituye el agua por zumo de naranja. Si se mantienen los otros tres productos y se vuelve a pedir agua, el programa registra un error en bebida. La puntuación por sí sola no distingue perseveración, intrusión y omisión.

## Pregunta e hipótesis

Desde el modelo de memoria de trabajo de Baddeley y Hitch (1974), formular una respuesta oral mientras se atiende a una conversación podría aumentar la competencia por recursos verbales. La hipótesis es que la llamada incremente más los errores en el mostrador que en el quiosco. Esta predicción se evalúa mediante la interacción entre modalidad de respuesta y llamada.

El trabajo de Salamé y Baddeley (1982) estudió el efecto del habla irrelevante sobre el recuerdo inmediato. Aquí, participar en una conversación añade demandas de atención y producción verbal. La comparación entre interfaces también implica diferencias de reconocimiento visual y ejecución motora, lo que limita la atribución de los efectos exclusivamente al bucle fonológico.

## Diseño implementado

Diseño intrasujeto 2 × 2 con dos ensayos de práctica y dieciséis experimentales.

| Modalidad de respuesta | Sin llamada | Con llamada |
| --- | ---: | ---: |
| Mostrador oral | 4 ensayos | 4 ensayos |
| Quiosco con imágenes | 4 ensayos | 4 ensayos |

- **Materiales.** El catálogo contiene 8 comidas, 4 guarniciones, 6 bebidas y 6 postres. Cada pedido inicial incluye un producto por categoría y se actualiza mediante una sustitución o cancelación.
- **Secuencia.** Tras el pedido hay una pausa de 700 ms y se presenta el cambio. Dos segundos después de finalizar el segundo audio, la señal inicia el cronómetro y, cuando corresponde, la llamada.
- **Medidas.** Cada categoría aporta 0 o 1 error según coincida con el pedido actualizado. El total va de 0 a 4 por ensayo. El tiempo termina al confirmar, antes de la anotación del experimentador. La participación en la llamada se registra por separado.
- **Orden.** Las cuatro secuencias distribuyen los bloques de pedidos A–D entre condiciones. El orden de las condiciones sigue fijo (mostrador sin y con llamada, seguido de quiosco sin y con llamada). Aunque la interfaz use la etiqueta «Williams», la práctica y la fatiga podrían confundirse con los efectos experimentales. Antes de recoger datos habría que contrabalancear también las condiciones.
- **Voces.** La demostración utiliza audios sintéticos provisionales. La llamada puede reproducirse automáticamente o activarse por frases mediante las teclas 1–7.

## Materiales y verificación

| Recurso | Contenido |
| --- | --- |
| [Estímulos](estimulos.json) y [guion](docs/GUION_VOCES.md) | Pedidos, cambios, imágenes y frases de la llamada |
| [Diseño](js/design.js) y [motor](js/engine.js) | Asignación, fases del ensayo, puntuación y CSV |
| [Escena](js/scene.js) e [interfaz](js/main.js) | Entorno de cafetería con A-Frame y controles |
| [Pruebas](tests/design.test.mjs) | Comprobaciones automatizadas con `node --test tests/design.test.mjs` |
| [Audios](grabaciones/VERIFICACION.md) | Duración y niveles de los archivos, verificables con `python3 scripts/verificar_audio.py` y FFmpeg |

Las pruebas de software no establecen la validez de la tarea como instrumento neuropsicológico. Queda pendiente el pilotaje con participantes y la comprobación en visor.

## Referencias

Baddeley, A. D., & Hitch, G. J. (1974). Working memory. En G. H. Bower (Ed.), *The psychology of learning and motivation* (vol. 8, pp. 47–89). Academic Press. [DOI](https://doi.org/10.1016/S0079-7421%2808%2960452-1)

Salamé, P., & Baddeley, A. (1982). Disruption of short-term memory by unattended speech: Implications for the structure of working memory. *Journal of Verbal Learning and Verbal Behavior, 21*(2), 150–164. [DOI](https://doi.org/10.1016/S0022-5371%2882%2990521-7)

## Autoría y licencia

[Información de cita](CITATION.cff) · [Licencia MIT del código propio](LICENSE). La biblioteca [A-Frame](https://github.com/aframevr/aframe) y los recursos de terceros conservan sus licencias respectivas.
