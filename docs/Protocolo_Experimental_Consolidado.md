# Interferencia verbal y memoria de trabajo en una cafetería virtual

**Protocolo experimental consolidado — versión 1.0, 19 de diciembre de 2026**  
Máster en Neurociencia · Universidad Complutense de Madrid · Procedimientos Experimentales

Proyecto teórico de investigación. El [registro maestro de decisiones metodológicas](DECISIONES_METODOLOGICAS.md) documenta los acuerdos de diseño. El presente protocolo describe el estudio propuesto. La recogida de datos y la implementación íntegra del diseño no se han realizado.

## 1. Justificación y objetivos

Mantener un encargo, incorporar una modificación y comunicar el pedido definitivo mientras se atiende una llamada telefónica exige coordinar diversos procesos de memoria de trabajo en una situación cotidiana. El modelo multicomponente de Baddeley y Hitch (1974) y Baddeley (2012) proporciona el marco cognitivo para estudiar la interferencia verbal concurrente. Se compararán una modalidad de producción oral en mostrador y otra de selección táctil mediante fotografías en quiosco. En ambas, la codificación inicial y la instrucción de cambio serán auditivas.

El paradigma toma como precedente metodológico los estudios de Cucinella et al. sobre demandas concurrentes en un supermercado virtual. Se propone una conversación telefónica en lugar de la tarea n-back, con la finalidad de aproximar el procedimiento a actividades cotidianas. La conversación implica procesos parcialmente distintos de la n-back y la contextualización realista no demuestra por sí sola la validez ecológica. La atribución precisa de las líneas futuras de Cucinella deberá verificarse al cerrar la revisión bibliográfica.

El objetivo general será determinar si la interferencia verbal asociada a la llamada afecta diferencialmente al rendimiento según la modalidad de ejecución del pedido y su carga de memoria.

### Objetivos específicos

- Comparar el coste de la llamada en la precisión del pedido entre el mostrador y el quiosco.
- Examinar cómo varía la precisión con la carga de dos a cinco productos y si dicha carga modifica el efecto diferencial de la llamada.
- Caracterizar los tipos de error, el tiempo de ejecución y el rendimiento en la tarea telefónica.

### Hipótesis

La hipótesis principal predice una disminución de la precisión asociada a la llamada de mayor magnitud en el mostrador verbal que en el quiosco táctil (interacción modalidad × llamada, promediada de forma equilibrada sobre los cuatro niveles de carga). Como hipótesis adicional, se espera que la carga creciente amplifique el coste diferencial de la interferencia verbal (interacción modalidad × llamada × carga). Los efectos principales y las restantes interacciones se estimarán en el mismo análisis.

## 2. Método

### 2.1. Participantes

La muestra estará constituida por estudiantes universitarios de máster de entre 22 y 27 años, seleccionados mediante muestreo no probabilístico de conveniencia. El proyecto teórico no establece un tamaño muestral fijo. Si se ejecuta la investigación, se justificarán previamente el tamaño muestral, la precisión esperada de las estimaciones y los criterios adicionales de selección. La muestra prevista es de población sana; la interpretación no se extenderá directamente a poblaciones clínicas.

### 2.2. Diseño experimental

Se empleará un diseño factorial intrasujeto 2 × 2 × 4, con medidas repetidas en los tres factores.

| Variable independiente | Niveles |
|---|---|
| Modalidad de ejecución | Mostrador verbal; quiosco táctil con apoyo visual |
| Interferencia verbal | Sin llamada; con llamada telefónica |
| Carga de memoria | Dos, tres, cuatro y cinco productos |

| ID | Modalidad | Llamada | Productos |
|---|---|---|---:|
| C01 | Mostrador verbal | Sin llamada | 2 |
| C02 | Mostrador verbal | Sin llamada | 3 |
| C03 | Mostrador verbal | Sin llamada | 4 |
| C04 | Mostrador verbal | Sin llamada | 5 |
| C05 | Mostrador verbal | Con llamada | 2 |
| C06 | Mostrador verbal | Con llamada | 3 |
| C07 | Mostrador verbal | Con llamada | 4 |
| C08 | Mostrador verbal | Con llamada | 5 |
| C09 | Quiosco táctil | Sin llamada | 2 |
| C10 | Quiosco táctil | Sin llamada | 3 |
| C11 | Quiosco táctil | Sin llamada | 4 |
| C12 | Quiosco táctil | Sin llamada | 5 |
| C13 | Quiosco táctil | Con llamada | 2 |
| C14 | Quiosco táctil | Con llamada | 3 |
| C15 | Quiosco táctil | Con llamada | 4 |
| C16 | Quiosco táctil | Con llamada | 5 |

Cada participante realizará 64 ensayos experimentales, distribuidos en cuatro bloques de 16. Cada bloque contendrá una vez las 16 condiciones; habrá cuatro observaciones por condición y 16 ensayos por nivel de carga. Antes de los bloques se realizarán dos ensayos de familiarización, uno por modalidad y uno con llamada, con la asignación equilibrada entre participantes según el acuerdo previo. Las prácticas quedarán excluidas del análisis. Se realizarán tres descansos entre bloques; su duración se determinará durante el pilotaje.

Se contrabalanceará el orden mediante un cuadrado de Williams de 16 secuencias. La asignación a cada secuencia será lo más equilibrada posible según la disponibilidad de participantes. Se comprobarán las transiciones entre bloques y se rotarán los materiales independientemente de las secuencias, para evitar su asociación sistemática con una condición. La tabla de asignación concreta se elaborará antes del pilotaje.

### 2.3. Materiales y entorno virtual

La tarea se desarrollará en una cafetería universitaria virtual, con mostrador atendido por un camarero y quiosco táctil. Ambas modalidades dispondrán, desde la señal de ejecución, de la misma carta fotográfica de 18 productos, sin nombres escritos, con una distribución visual equivalente. Los pedidos serán orales en el mostrador y se realizarán mediante selección de fotografías en el quiosco. El entorno de realidad virtual reproducirá el sonido mediante el sistema integrado del visor. La llamada será audible independientemente de la orientación de la cabeza. El ruido y la actividad visual de fondo serán equivalentes entre condiciones.

| Categoría | Productos |
|---|---|
| Principal | Pincho de tortilla, sándwich mixto, hamburguesa |
| Acompañamiento | Patatas fritas, ensalada, croquetas |
| Bebida fría | Agua, Coca-Cola, zumo de naranja |
| Bebida caliente | Café con leche, té, chocolate caliente |
| Bollería | Cruasán, magdalena, dónut |
| Fruta | Manzana, plátano, pera |

El catálogo se conserva en [Carta_18_productos.csv](Carta_18_productos.csv), con las correspondencias disponibles respecto a las normas de alimentos consultadas previamente. Los estímulos proceden de una propuesta basada en alimentos habituales de una cafetería universitaria. Se priorizarán la familiaridad léxica y la naturalidad de las combinaciones; no se exige igualación estricta de longitud silábica. En la preparación de materiales se medirán la duración e inteligibilidad de las locuciones y se controlarán la intensidad, la voz, el ritmo y la prosodia sin eliminar su naturalidad.

Cada pedido contendrá entre dos y cinco productos pertenecientes a categorías diferentes. En todos los ensayos habrá una única sustitución dentro de la misma categoría, manteniéndose constante el número de productos solicitados. Los pedidos y direcciones de sustitución se distribuirán entre niveles de carga, modalidades, bloques y llamada. Se rotarán la categoría y posición inicial del producto sustituido. La presencia de una categoría, incluido el postre, no se vinculará sistemáticamente a un único nivel de carga. Se comprobará el equilibrio de frecuencias de exposición inicial y final, sustituciones y posición con la matriz de estímulos. La matriz exacta, las imágenes definitivas, los audios y el guion completo se prepararán y validarán durante la puesta en práctica del proyecto.

### 2.4. Procedimiento experimental

Tras recibir las instrucciones y realizar los ensayos de familiarización, cada participante completará los cuatro bloques. Se explicará que el nuevo producto reemplaza al anterior de la misma categoría. Podrá elegir el orden de respuesta y rectificar hasta confirmar, sin límite temporal prefijado. Durante los ensayos experimentales no se proporcionará retroalimentación sobre la exactitud.

| Fase | Con llamada | Sin llamada |
|---|---|---|
| Codificación | Escucha del pedido inicial de dos a cinco productos | Misma estructura de pedido |
| Mantenimiento | Primera pregunta telefónica de elección y respuesta del participante | Intervalo de retención equivalente sin conversación |
| Actualización | En una pausa conversacional, instrucción «Mejor ponme…» que sustituye un producto | Misma instrucción de cambio |
| Reanudación y señal | Segunda pregunta, relativa al motivo de la elección. La señal autoriza la ejecución | Intervalo equivalente y misma señal |
| Ejecución | Pedido actualizado oral o táctil mientras sigue activa la llamada | Pedido actualizado oral o táctil sin llamada |
| Confirmación | Pulsación del botón común, fin del cronometraje | Mismo botón y criterio de finalización |

La conversación estará formada por dos preguntas relacionadas de una situación universitaria cotidiana, semánticamente independiente del pedido. Se utilizarán guiones de duración y complejidad comparables, con una misma interlocutora prevista para la grabación. La actualización se presentará en una pausa entre turnos, evitando que el interlocutor telefónico y la persona de la mesa hablen simultáneamente. En el mostrador se admitirá la alternancia entre el habla dirigida al camarero y a la llamada. La sincronización, duración de los intervalos, manejo de ausencia de respuesta a la primera pregunta y reglas de equivalencia temporal entre condiciones se fijarán mediante pilotaje. No se asignan duraciones numéricas definitivas en este proyecto.

Ejemplo de carga tres: el acompañante solicita «Un sándwich mixto, unas patatas fritas y una Coca-Cola». Durante la llamada, el interlocutor pregunta «¿Prefieres estudiar en casa o en la biblioteca?». Tras la respuesta, el acompañante dice «Mejor ponme una ensalada». El interlocutor pregunta «¿Por qué?» y, tras la señal, se realiza el pedido definitivo (sándwich mixto, ensalada y Coca-Cola). Se finaliza mediante el mismo botón en ambas modalidades.

### 2.5. Variables dependientes y registro

**Precisión (variable principal).** Proporción de productos esperados en el pedido actualizado que están presentes en la respuesta definitiva. Se calculará como el número de productos correctos dividido por la carga inicial (2, 3, 4 o 5), con un máximo de un acierto por producto. Se conservará un indicador binario por cada producto esperado, así como numerador y denominador por ensayo. Las adiciones de productos no solicitados se registrarán aparte; una precisión del 100 % puede coexistir con adiciones.

**Tipos de error.**

| Error | Definición |
|---|---|
| Omisión | Ausencia de un producto esperado sin otro que lo sustituya. |
| Perseveración | Conservación del producto retirado en lugar del sustituto. |
| Sustitución | Producto incorrecto en lugar de uno esperado, distinto de la perseveración. |
| Intrusión | Adición de un producto ajeno al pedido actualizado que no se ha clasificado como sustitución o perseveración. |

Se distinguirán los errores de los elementos mantenidos y del actualizado. La clasificación será mutuamente excluyente por discrepancia y se conservarán las adiciones brutas por separado. Se registrarán las rectificaciones, pero la precisión principal reflejará el pedido final confirmado. Se especificará un manual de codificación para los casos ambiguos antes de recoger datos.

**Tiempo de ejecución.** Segundos transcurridos desde la señal hasta la confirmación del pedido, incluido el tiempo dedicado a la llamada durante ese intervalo. La codificación posterior de las respuestas orales quedará fuera del cronometraje.

**Rendimiento en la llamada.** Por cada pregunta se registrará una puntuación ordinal de pertinencia y participación: 0 si no responde teniendo oportunidad; 1 si responde sin relación con lo preguntado; 2 si responde pertinentemente. Se distinguirán las preguntas sin oportunidad efectiva de respuesta y los ensayos sin llamada, registrándose ambos como no aplicables y sin puntuación. También se registrará la latencia de respuesta, la duración del habla y la coincidencia temporal con la ejecución. No se puntuará la calidad lingüística. Se conservará cada pregunta separadamente. La agregación, si procede, se fijará antes del análisis. Dos evaluadores comprobarán la fiabilidad de la codificación durante el pilotaje.

Con consentimiento específico se grabarán la conversación y el pedido oral. Se registrarán mediante marcas temporales sincronizadas la señal, las selecciones, la primera acción de pedido, los turnos de habla, las rectificaciones y la confirmación.

## 3. Plan de análisis

Se excluirán los ensayos de práctica. Se describirá el rendimiento por modalidad, llamada y carga, con medidas de tendencia central, dispersión y tasas de error. El análisis principal utilizará un modelo lineal generalizado mixto binomial con enlace logit sobre el indicador de acierto por producto esperado. Los efectos fijos serán modalidad, llamada, carga como factor de cuatro niveles y sus interacciones. Los efectos aleatorios tendrán en cuenta las medidas repetidas por participante y, según la estructura final de materiales, la agrupación por producto y ensayo dentro de participante. Se especificará la estructura de pendientes aleatorias y se examinarán la convergencia y el ajuste antes del análisis definitivo.

El contraste principal comparará las pérdidas de precisión con llamada en las dos modalidades, promediando de forma equilibrada los cuatro niveles de carga. El coste de la llamada se definirá como la probabilidad estimada de acierto sin llamada menos la probabilidad con llamada. La interacción triple evaluará si esa diferencia varía con la carga. Se presentarán probabilidades estimadas, tamaños del efecto e intervalos de confianza del 95 %.

Se analizarán como medidas complementarias los tiempos, los errores desglosados, las adiciones y el rendimiento telefónico. Antes de recoger datos se especificarán sus modelos (adecuados a la distribución de cada medida), los criterios de tratamiento de datos incompletos y la corrección por comparaciones múltiples. Se interpretará la precisión junto con el tiempo y el desempeño en la tarea secundaria, para detectar posibles estrategias de priorización entre tareas. Se prevé realizar el análisis en Python, conforme al acuerdo anterior. No se presentan datos empíricos ni resultados de potencia del diseño vigente.

## 4. Resultados esperados e interpretación

Un mayor descenso de la precisión con llamada en el mostrador sería compatible con la hipótesis de competencia entre demandas verbales. Si el coste diferencial creciese al aumentar los productos, el resultado apoyaría la hipótesis adicional. Los tipos de error ayudarían a describir el patrón de rendimiento, sin identificar de manera exclusiva el mecanismo cognitivo que lo origina.

La comparación verbal/táctil también implica diferencias de recuerdo, reconocimiento, producción oral, selección manual y coordinación de respuestas. La llamada exige recursos atencionales y ejecutivos además de recursos verbales. En particular, el conflicto de respuestas concurrentes y la alternancia de turnos pueden contribuir al efecto observado (Pashler, 1990; Uittenhove et al., 2019). En este diseño la actualización ocurre entre turnos de una llamada activa y no constituye una manipulación independiente de la fase de interferencia. Por ello, no se atribuirán los resultados exclusivamente al bucle fonológico ni se afirmará que el paradigma aísla los efectos sobre la actualización.

## 5. Pilotaje y condiciones para una eventual ejecución

Antes de realizar el estudio se deberán comprobar los siguientes aspectos.

- La inteligibilidad, duración y comparabilidad de los estímulos; naturalidad y equilibrio de la matriz de pedidos.
- La regla de presentación de la segunda instrucción, la equivalencia temporal de las condiciones con y sin llamada, y la ausencia de superposición acústica entre interlocutores.
- La coincidencia temporal efectiva de las tareas en ambas modalidades y el registro de los ensayos sin oportunidad de respuesta. Se fijará un criterio de solapamiento antes de la recogida de datos; como punto de partida, se considerará la presencia de habla telefónica del participante entre su primera acción de pedido y la confirmación.
- La duración de la sesión, la fatiga, la tolerancia al entorno virtual y los descansos.
- La fiabilidad del registro, la sincronización entre señal y audio, el guardado de datos y la concordancia entre evaluadores.
- La planificación muestral, los criterios de selección y los procedimientos de consentimiento, protección, acceso y custodia de las grabaciones. Una eventual ejecución requerirá evaluación ética y las autorizaciones pertinentes.

El prototipo existente pertenece a un diseño anterior. Deberá adaptarse y verificarse antes de utilizarlo en una investigación. El presente documento consolida la metodología teórica, sin afirmar que el nuevo paradigma esté validado.

## 6. Referencias de trabajo

Se mantienen los antecedentes previamente documentados; el cierre de la bibliografía y de las citas exactas del manuscrito queda sujeto a la revisión final. No se añaden referencias estadísticas nuevas.

- Baddeley, A. (2012). Working memory: Theories, models, and controversies. *Annual Review of Psychology, 63*, 1–29. https://doi.org/10.1146/annurev-psych-120710-100422
- Baddeley, A. D., & Hitch, G. J. (1974). Working memory. En G. H. Bower (Ed.), *The psychology of learning and motivation* (vol. 8, pp. 47–89). Academic Press. https://doi.org/10.1016/S0079-7421%2808%2960452-1
- Baddeley, Lewis y Vallar (1984). Exploring the articulatory loop. https://doi.org/10.1080/14640748408402157
- Pashler (1990). https://doi.org/10.1037/0096-1523.16.4.826
- Uittenhove et al. (2019). https://doi.org/10.1037/xge0000566
- Williams (1949). https://doi.org/10.1071/CH9490149
- Cucinella et al. (2026), estudios de supermercado virtual: https://doi.org/10.1016/j.apergo.2026.104781 y https://doi.org/10.2196/84893 (metadatos y atribución exacta por revisar en la bibliografía final).

Los protocolos de pilotaje anteriores se conservan como documentación histórica: [Markdown](Procedimiento_Cafeteria_Virtual_Pilotaje.md) y [Word](Procedimiento_Cafeteria_Virtual_Pilotaje.docx).
