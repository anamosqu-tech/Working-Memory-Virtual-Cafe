# Interferencia verbal y memoria de trabajo en una cafetería virtual

[Ana Mosqueira Ascaso](https://github.com/anamosqu-tech) · Máster en Neurociencia · Universidad Complutense de Madrid  
Procedimientos Experimentales · Curso 2026–2027

> **Actualización metodológica (19/12/2026).** El diseño acordado para el estudio previsto es ahora factorial intrasujeto **2 × 2 × 4 (16 condiciones experimentales)**: modalidad de pedido × presencia de llamada × carga de memoria (2–5 productos). La llamada comienza antes de la actualización y continúa durante la ejecución. Consultar el [registro maestro de decisiones metodológicas](docs/DECISIONES_METODOLOGICAS.md), que prevalece sobre las descripciones anteriores del diseño. El protocolo, la demostración y el resto de este README conservan su versión anterior y están pendientes de adaptación; el nuevo diseño no está implementado.

**¿Cuánto afecta una llamada a la precisión de un pedido cuando se hace en voz alta o mediante una pantalla táctil?**

En esta cafetería virtual, el participante escucha un pedido de cuatro productos. Antes de pedir, recibe un cambio de última hora. Debe recordar los tres productos que se mantienen e incorporar el nuevo. En unos ensayos comunica el pedido al camarero y en otros selecciona fotografías en un quiosco.

[Consultar el protocolo y el anexo](docs/Procedimiento_Cafeteria_Virtual_Pilotaje.md) · [Descargar el protocolo en Word](docs/Procedimiento_Cafeteria_Virtual_Pilotaje.docx) · [Probar la demostración](https://anamosqu-tech.github.io/Working-Memory-Virtual-Cafe/)

## Diseño del estudio

La hipótesis principal es que atender una llamada reducirá más los aciertos en el mostrador que en el quiosco. Para evaluarla, se comparará la pérdida de aciertos entre los ensayos sin llamada y con llamada en cada modalidad de respuesta.

| Diseño intrasujeto 2 × 2 | Sin llamada | Con llamada |
| --- | --- | --- |
| Mostrador · respuesta oral | 4 ensayos | 4 ensayos |
| Quiosco · selección táctil | 4 ensayos | 4 ensayos |

Se prevé que 64 estudiantes universitarios realicen dos ensayos de práctica y 16 experimentales. La medida principal será el número de productos correctos al confirmar el pedido actualizado (0–4). Se registrarán por separado las adiciones y el tiempo de ejecución.

Un mayor coste de la llamada en el mostrador sería compatible con una mayor interferencia verbal. La interpretación también debe considerar la coordinación de los turnos de habla y las diferencias entre nombrar un producto y seleccionar su fotografía.

## Estado del proyecto

El estudio está en fase previa al pilotaje. Este repositorio contiene el protocolo y un prototipo en A-Frame y WebXR. No se presentan datos de participantes.

**La demostración corresponde a una versión anterior.** Utilícese solo con datos ficticios. Falta validar el guardado y la recuperación de los registros.

| Aspecto | Protocolo para pilotaje | Demostración actual |
|---|---|---|
| Materiales | Cuatro productos de seis categorías disponibles y una sustitución por ensayo | Cuatro categorías con sustituciones o eliminaciones |
| Llamada | La pregunta termina al sonar la señal | La llamada comienza con la señal |
| Apoyo visual y confirmación | Misma carta fotográfica y mismo botón en ambas modalidades | Iconos en el quiosco y carta opcional en el mostrador, con controles diferentes |
| Orden | Cuatro secuencias de Williams y rotación independiente de los conjuntos de pedidos | Condiciones en orden fijo y rotación de los materiales |
| Registro | Aciertos, adiciones, tiempo y participación. Audio con consentimiento específico y marcas sincronizadas para el pilotaje | Errores por categoría, tiempos y participación en un CSV local, sin grabación sincronizada |

El protocolo describe el estudio previsto. Los apartados siguientes documentan el fundamento y la versión de demostración que se puede ejecutar hoy.

## Resumen de la demostración

Mantener un pedido en memoria mientras se incorpora un cambio de última hora exige conservar la información que sigue siendo pertinente y sustituir o descartar parte de la instrucción inicial. Una demanda verbal concurrente durante la respuesta podría dificultar la ejecución de esta tarea. El objetivo del estudio es determinar si el coste de atender una llamada simulada varía según el pedido se comunique oralmente en un mostrador o se introduzca mediante imágenes en un quiosco virtual.

Se propone un diseño factorial intrasujeto 2 × 2 en población universitaria. La variable principal será el número de categorías del pedido final que difieran de la instrucción actualizada. La hipótesis principal predice que la llamada producirá un incremento mayor de los errores en el mostrador que en el quiosco. El tiempo de ejecución se analizará como medida secundaria.

## Fundamento teórico

El modelo multicomponente de memoria de trabajo distingue los procesos de mantenimiento temporal de información verbal y visoespacial de las funciones de control que coordinan la actividad concurrente (Baddeley y Hitch, 1974; Baddeley, 2012). En ambas modalidades, el participante escucha el pedido y su modificación. La diferencia experimental aparece al recuperar y comunicar el contenido actualizado.

En el mostrador, el participante debe formular oralmente el pedido y coordinar su producción con los turnos de la llamada. En el quiosco, las imágenes proporcionan claves de reconocimiento, aunque la búsqueda visual y la selección manual también requieren atención. Esta comparación permite examinar en qué medida la modalidad de respuesta modifica la interferencia de una segunda tarea verbal.

La distinción entre escuchar y participar en una conversación es relevante. Salamé y Baddeley (1982) estudiaron la interferencia del habla desatendida sobre el recuerdo inmediato. Por su parte, Strayer y Johnston (2001) investigaron las demandas atencionales de conversar por teléfono durante la conducción simulada. Estos antecedentes justifican examinar tanto la competencia por recursos verbales como las exigencias de coordinación entre tareas. Su contribución relativa sigue siendo una pregunta abierta en este paradigma.

## Objetivos e hipótesis

| Contraste | Predicción |
| --- | --- |
| Interacción entre modalidad y llamada, contraste principal | El incremento de errores asociado a la llamada será mayor en el mostrador que en el quiosco. |
| Efecto medio de la llamada | Se espera un mayor número de errores con llamada en el conjunto de las dos modalidades. |
| Tiempo de ejecución, contraste secundario | Se prevé una mayor duración de la respuesta con llamada. Se explorará si este incremento varía entre modalidades. |

## Método de la demostración

### Participantes y diseño

Se prevé reclutar estudiantes universitarios. Antes de iniciar la recogida de datos se deberán especificar los criterios de selección, justificar el tamaño muestral para el contraste principal y concretar el procedimiento de consentimiento informado y protección de datos.

Cada participante completará dos ensayos de práctica y dieciséis experimentales. Los dos factores intrasujeto son la modalidad de respuesta y la presencia de una llamada simulada durante la ejecución.

| Modalidad de respuesta | Sin llamada | Con llamada |
| --- | ---: | ---: |
| Mostrador · producción oral | 4 ensayos | 4 ensayos |
| Quiosco · selección mediante imágenes | 4 ensayos | 4 ensayos |

### Estímulos y procedimiento

El [catálogo de estímulos](estimulos.json) incluye 24 productos distribuidos en cuatro categorías del prototipo. Cada pedido inicial contiene una comida, una guarnición, una bebida y un postre. Una segunda instrucción introduce una sustitución o una cancelación. La ampliación a seis categorías corresponde a una versión del protocolo pendiente de implementación.

1. **Codificación.** El participante escucha el pedido inicial.
2. **Actualización.** Tras una pausa de 700 ms, escucha la modificación y debe mantener el resto del pedido.
3. **Ejecución.** Dos segundos después de finalizar la modificación, una señal marca el inicio del cronometraje y, en las condiciones correspondientes, de la llamada simulada. El participante comunica el pedido o selecciona los productos en el quiosco.
4. **Confirmación.** El cronometraje finaliza al confirmar la respuesta. En el mostrador, el experimentador registra a continuación el pedido verbal. En el quiosco, el programa registra la selección.

En el ensayo A1 se solicitan una hamburguesa vegetal, patatas fritas, agua y una manzana. La segunda instrucción sustituye el agua por zumo de naranja. Si el participante conserva los otros tres productos y pide agua, obtiene un error en la categoría de bebida. La respuesta es compatible con la persistencia del elemento inicial, aunque la puntuación agregada no identifica por sí sola el mecanismo del error.

### Variables y registro

| Medida | Definición operativa |
| --- | --- |
| Errores por ensayo, variable principal | Suma de categorías con discrepancia respecto al pedido actualizado, de 0 a 4. Tras una cancelación, dejar vacía la categoría correspondiente es correcto. |
| Tiempo de ejecución | Intervalo entre la señal de respuesta y la confirmación, expresado en segundos. Incluye la producción oral o las acciones de selección, según la modalidad. |
| Participación en la llamada | Registro de si el participante respondió, no respondió, careció de oportunidad o realizó un ensayo sin llamada. Permite valorar la exposición efectiva a la tarea secundaria. |

El archivo CSV conserva el pedido esperado y el realizado, los errores desglosados, las rectificaciones, la condición y el identificador de ensayo. Esta información permite revisar qué respuesta originó cada discrepancia.

## Plan de análisis de la versión anterior

Se excluirán los ensayos de práctica. Para cada participante se calculará la media de errores por ensayo en cada condición. El coste de la llamada se estimará restando la media sin llamada de la media con llamada dentro de cada modalidad.

**Contraste principal = coste en el mostrador − coste en el quiosco.**

Un valor positivo indica un incremento mayor de errores en el mostrador. Una diferencia global de rendimiento entre interfaces, por sí sola, no demuestra interferencia diferencial.

Se propone estimar la interacción mediante un ANOVA de medidas repetidas 2 × 2 e informar de la diferencia de costes y su intervalo de confianza del 95 %. Dado el rango acotado de la puntuación y el reducido número de ensayos por condición, se examinarán la distribución de los contrastes individuales y la posible concentración de puntuaciones en cero. El tiempo se analizará por separado y se interpretará junto con la precisión para detectar posibles intercambios entre rapidez y exactitud.

## Alcance e interpretación

- **Orden de presentación.** Las secuencias del prototipo rotan los bloques de pedidos A–D entre condiciones. Las condiciones mantienen un orden fijo. Antes de recoger datos se debe contrabalancear también su orden para reducir la confusión con la práctica y la fatiga.
- **Momento de la interferencia.** La llamada comienza después de la modificación. El diseño evalúa la ejecución del pedido ya actualizado bajo doble tarea. Para estudiar específicamente la interferencia durante la actualización habría que manipular el momento de inicio de la llamada.
- **Especificidad cognitiva.** Una interacción sería compatible con una mayor competencia verbal en el mostrador. También podrían contribuir las claves visuales del quiosco, las demandas motoras y la alternancia de turnos. El diseño no permite atribuir el efecto exclusivamente al bucle fonológico.
- **Pilotaje.** Se deberá comprobar la inteligibilidad de los audios sintéticos, la equivalencia de los pedidos, la oportunidad de responder a la llamada y el funcionamiento en visor. La semejanza con una cafetería cotidiana no establece por sí misma la validez ecológica de las medidas.

## Acceso al prototipo y reproducibilidad

Para reproducir la demostración actual, descargue [la rama principal en ZIP](https://github.com/anamosqu-tech/Working-Memory-Virtual-Cafe/archive/refs/heads/main.zip). El [paquete anterior](Cafeteria-virtual-prototipo.zip) conserva una versión previa de la documentación y del cargador gráfico.

1. Descargue y descomprima el archivo. Abra una terminal en la carpeta que contiene `index.html`, `assets`, `css` y `js`.
2. Con Python 3 instalado, ejecute `python3 -m http.server 8080 --bind 127.0.0.1`. En macOS también puede ejecutar `bash abrir.command`.
3. Abra [la aplicación local](http://127.0.0.1:8080/), utilice auriculares y conserve el identificador aleatorio. Seleccione **Comenzar sesión** y después **Comenzar ensayo**.
4. Para explorar ambas interfaces, complete los dos ensayos de práctica. En el mostrador, confirme con la barra espaciadora y registre la respuesta. En el quiosco, seleccione las imágenes y confirme el pedido.
5. Utilice **Descargar CSV** para exportar los registros. La aplicación puede conservar respuestas en el almacenamiento local del navegador. Evite introducir datos identificativos. Detenga el servidor con Ctrl+C.

El paquete incluye la lógica del diseño en `js/design.js`, la secuencia temporal en `js/engine.js` y el guion en `docs/GUION_VOCES.md`. Con Node.js instalado, las pruebas se ejecutan mediante `node --test tests/design.test.mjs`. Estas comprobaciones evalúan el software. La fiabilidad y la validez de las medidas requieren evaluación empírica.

## Referencias

Baddeley, A. (2012). Working memory: Theories, models, and controversies. *Annual Review of Psychology, 63*, 1–29. [DOI](https://doi.org/10.1146/annurev-psych-120710-100422)

Baddeley, A. D., & Hitch, G. J. (1974). Working memory. En G. H. Bower (Ed.), *The psychology of learning and motivation* (vol. 8, pp. 47–89). Academic Press. [DOI](https://doi.org/10.1016/S0079-7421%2808%2960452-1)

Salamé, P., & Baddeley, A. D. (1982). Disruption of short-term memory by unattended speech: Implications for the structure of working memory. *Journal of Verbal Learning and Verbal Behavior, 21*(2), 150–164. [DOI](https://doi.org/10.1016/S0022-5371%2882%2990521-7)

Strayer, D. L., & Johnston, W. A. (2001). Driven to distraction: Dual-task studies of simulated driving and conversing on a cellular telephone. *Psychological Science, 12*(6), 462–466. [PubMed](https://pubmed.ncbi.nlm.nih.gov/11760132/)

## Cita y licencia

[Metadatos de citación](CITATION.cff) · [Licencia MIT del código propio](LICENSE). A-Frame y los recursos de terceros conservan sus respectivas licencias.
