# Registro maestro de decisiones metodológicas

**Versión 2.1 — 19/12/2026**  
**Estado:** diseño acordado por la autora y [protocolo teórico consolidado](Protocolo_Experimental_Consolidado.md); pendientes el pilotaje, la validación académica y la implementación.  
Este archivo recoge decisiones explícitamente confirmadas para el estudio previsto. El código y los documentos anteriores pueden describir versiones históricas; no deben interpretarse como evidencia de que el nuevo diseño esté implementado.

## D01. Fundamento y objetivo (ACORDADO)

Se adopta el modelo multicomponente de memoria de trabajo de Baddeley para investigar el efecto de una interferencia verbal concurrente sobre el mantenimiento, la actualización y la recuperación de información en una actividad cotidiana simulada mediante realidad virtual. Se compararán dos modalidades de realización del pedido: verbal (mostrador) y táctil con apoyo visual (quiosco).

Cucinella et al. constituyen el precedente metodológico del entorno cotidiano virtual y de la tarea concurrente. La propuesta sustituye la tarea n-back por una llamada telefónica; no presupone equivalencia cognitiva entre ambas tareas. La cita exacta y la atribución de la propuesta de investigación futura deberán comprobarse en el artículo original antes de cerrar el manuscrito.

La hipótesis principal es que el coste de la llamada será mayor en el mostrador que en el quiosco. La comparación se fundamenta en Baddeley, sin considerar ninguna modalidad una medida pura de un subsistema: pueden contribuir las diferencias entre recuerdo y reconocimiento, la competencia entre respuestas, la atención y el control ejecutivo.

## D02. Diseño factorial (ACORDADO, sustituye al 2 × 2 anterior)

Diseño factorial **intrasujeto 2 × 2 × 4**, con medidas repetidas en los tres factores:

| Factor | Niveles |
|---|---|
| Modalidad de realización del pedido | Mostrador verbal; quiosco táctil con apoyo visual |
| Interferencia verbal | Sin llamada; con llamada telefónica |
| Carga de memoria | 2, 3, 4 y 5 productos |

**16 condiciones experimentales distintas.** Cada participante realizará cuatro ensayos por condición, distribuidos en cuatro bloques de 16 ensayos. Cada bloque contiene una vez las 16 condiciones, en orden contrabalanceado. Se realizarán dos ensayos de familiarización antes de los bloques, excluidos del análisis principal, y tres descansos entre bloques. En total, 64 ensayos experimentales y 2 de práctica por participante (66 ensayos). La duración de las sesiones y los descansos, así como la posible fatiga, deberán comprobarse durante el pilotaje. Cuatro repeticiones por condición no garantizan por sí solas suficiente potencia estadística.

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

Los identificadores son etiquetas descriptivas, no el orden de presentación. La predicción adicional es que, al aumentar la carga de memoria, aumente el coste de la interferencia, especialmente en el mostrador. El contraste principal será la interacción modalidad × llamada, promediada de forma equilibrada sobre las cuatro cargas. La interacción triple con la carga constituye una hipótesis adicional.

## D03. Secuencia de un ensayo (ACORDADA, duraciones sujetas a pilotaje)

1. El participante recibe oralmente un pedido de entre dos y cinco productos de una persona que permanece en la mesa.
2. En la condición con interferencia, comienza una llamada con una primera pregunta de elección sobre una situación universitaria cotidiana, independiente semánticamente del pedido. El participante responde.
3. En una pausa entre turnos, la persona de la mesa dice «Mejor ponme…» y nombra el nuevo producto. El participante sustituye un solo elemento por otro de la misma categoría y conserva los demás. El número de productos permanece constante.
4. Se reanuda la conversación con una segunda pregunta relacionada con la primera, que solicita el motivo de la elección («¿Por qué?»).
5. La señal marca el inicio de la ejecución: el participante realiza el pedido actualizado en la modalidad correspondiente mientras atiende la llamada. En el mostrador se admite la alternancia de turnos de habla.
6. La confirmación del pedido detiene el cronómetro.
7. En las condiciones sin llamada se conserva la estructura de pedido, sustitución y respuesta, sin conversación concurrente.

Ejemplo ilustrativo: sándwich, patatas y Coca-Cola. La llamada pregunta «¿Prefieres estudiar en casa o en la biblioteca?». El participante responde «En la biblioteca». En la pausa, la persona de la mesa dice «Mejor ponme una ensalada». El interlocutor telefónico pregunta «¿Por qué?» y el participante ejecuta el pedido tras la señal mientras atiende esa segunda pregunta.

Se evitará la superposición acústica entre las voces de los interlocutores y se presentará el cambio en una pausa conversacional. La llamada permanece activa, aunque la actualización se produce entre turnos de habla y no durante producción verbal simultánea. El pilotaje determinará las duraciones, la regla temporal de presentación del cambio, el manejo de ausencia de respuesta a la primera pregunta y la equivalencia temporal entre condiciones. Se registrará la exposición efectiva a la llamada y el solapamiento durante la ejecución. El diseño no permite aislar la interferencia específica de la actualización frente a los demás procesos cognitivos concurrentes.

## D04. Materiales (ACUERDO PREVIO CONSERVADO)

- [Carta de 18 productos recuperada de la rama pilotaje](Carta_18_productos.csv), distribuida en seis categorías semánticas de tres productos. Se conserva el catálogo original y sus correspondencias con las normas de alimentos, sin atribuir puntuaciones a productos sin entrada específica.

| Categoría | Productos |
|---|---|
| Principal | Pincho de tortilla, sándwich mixto, hamburguesa |
| Acompañamiento | Patatas fritas, ensalada, croquetas |
| Bebida fría | Agua, Coca-Cola, zumo de naranja |
| Bebida caliente | Café con leche, té, chocolate caliente |
| Bollería | Cruasán, magdalena, dónut |
| Fruta | Manzana, plátano, pera |

Aquarius apareció en ejemplos históricos, pero no forma parte del catálogo recuperado. Se conservará la carta acordada hasta que se apruebe expresamente cualquier cambio.

- Los productos se seleccionarán entre los habituales de una cafetería universitaria. Se priorizarán la familiaridad de los nombres y la naturalidad del pedido frente a una igualación estricta de la longitud silábica y la duración acústica.
- Cada pedido contendrá de dos a cinco productos de categorías distintas. Se rotarán las categorías y la posición inicial del producto sustituido. El postre podrá aparecer en pedidos de distinta carga.
- La fórmula de actualización «Mejor ponme…» se mantendrá con y sin llamada. Queda por concretar la matriz de pedidos para las cuatro cargas y comprobar el equilibrio de frecuencias, posiciones y direcciones de sustitución.

### Presentación y respuesta

- El sonido se reproducirá mediante el sistema integrado del visor de realidad virtual. La llamada se oirá con independencia de la orientación de la cabeza. El ruido ambiental y la actividad visual de fondo se mantendrán equivalentes entre condiciones.
- Desde la señal de respuesta, ambas modalidades ofrecerán la misma carta fotográfica sin texto y con idéntica distribución. En el mostrador se nombrarán los productos y en el quiosco se seleccionarán las fotografías.
- Cada participante podrá elegir el orden de respuesta y rectificar hasta confirmar, sin límite temporal prefijado. No recibirá avisos de error durante los ensayos experimentales.
- La señal iniciará el cronometraje. La pulsación del mismo botón virtual en ambas modalidades confirmará el pedido y detendrá el cronómetro. La codificación posterior de la respuesta oral quedará fuera de ese tiempo.

### Variable dependiente principal (ACORDADA)

La precisión del pedido definitivo se operativizará mediante la proporción de productos correctos: número de productos correctos del pedido actualizado presentes al confirmar, dividido por el número de productos solicitados (2, 3, 4 o 5). Se contará cada producto esperado como máximo una vez. Se conservarán también el numerador y el denominador por ensayo para el análisis estadístico. Las adiciones de productos no solicitados se registrarán por separado; por ello, una proporción de 1 no implica necesariamente ausencia de adiciones. Las rectificaciones se registrarán, pero la precisión principal reflejará el pedido confirmado. El tiempo de ejecución y el rendimiento en la llamada se conservarán como medidas complementarias.

### Clasificación de errores (ACORDADA)

| Tipo | Definición operativa |
|---|---|
| Omisión | Ausencia de un producto esperado sin otro producto que lo sustituya. |
| Perseveración | Conservación del producto retirado tras la instrucción de cambio en lugar de su sustituto. |
| Sustitución | Selección o denominación de un producto incorrecto en lugar de uno esperado, distinta de la perseveración. |
| Intrusión | Adición de un producto que no corresponde al pedido actualizado y que no se ha contabilizado como sustitución o perseveración. |

Se codificarán por separado los errores de los elementos mantenidos y del elemento actualizado. La clasificación será mutuamente excluyente para cada discrepancia: una sustitución o perseveración no se contabilizará además como omisión e intrusión. Las adiciones brutas se registrarán también como medida descriptiva independiente, sin sumarlas de nuevo al total de errores clasificados. Las rectificaciones anteriores a la confirmación se registrarán por separado; si el pedido final es correcto, no se penalizarán en la precisión principal. La atribución de cada tipo de error a un mecanismo cognitivo se interpretará con cautela.

### Registro de las dos tareas

Con consentimiento específico, se grabarán la conversación y el pedido oral. Se registrarán el orden de respuesta, las rectificaciones, el pedido confirmado y las selecciones táctiles. Las marcas temporales de la señal, las respuestas y la confirmación permitirán examinar el solapamiento entre tareas. La sincronización deberá verificarse en el pilotaje.

### Rendimiento en la llamada (ACORDADO)

Se registrará, como medida secundaria, la participación y la pertinencia de la respuesta a cada pregunta telefónica mediante una escala ordinal: 0 = no responde pese a tener oportunidad; 1 = respuesta ajena a la pregunta; 2 = respuesta pertinente. Los ensayos sin llamada y las preguntas sin oportunidad efectiva de respuesta se registrarán como no aplicables y sin puntuación, distinguiendo ambos motivos. Se conservarán la latencia desde el final de la pregunta hasta el inicio de la respuesta, la duración del habla y el solapamiento temporal con la ejecución del pedido. Si no hay respuesta, la latencia no se imputará como cero. No se evaluarán riqueza léxica, corrección gramatical ni calidad comunicativa. Durante el pilotaje, dos evaluadores comprobarán la fiabilidad de la codificación de pertinencia. Se formularán dos preguntas relacionadas (elección y motivo) por ensayo con llamada. Se conservará la puntuación de cada pregunta por separado; la agregación de puntuaciones y el guion concreto quedan pendientes.

### Participantes y contrabalanceo

Se propone un muestreo no probabilístico de conveniencia de estudiantes universitarios de máster de entre 22 y 27 años, ambos inclusive. El proyecto teórico no fija un tamaño muestral definitivo. La cifra anterior de 64 participantes queda como antecedente de planificación, no como compromiso de reclutamiento.

Se utilizará un cuadrado de Williams de 16 secuencias para contrabalancear las 16 condiciones. Se procurará distribuir a los participantes de la manera más equilibrada posible entre las 16 secuencias por bloque, según el tamaño de muestra disponible. Los cuatro bloques tendrán las 16 condiciones una vez cada uno. Las secuencias podrán rotarse entre bloques, manteniendo el equilibrio y comprobando las transiciones entre bloques por separado. La rotación de los conjuntos de pedidos será independiente del orden de las condiciones, con el fin de evitar asociaciones sistemáticas entre alimentos y condiciones. La tabla de asignación concreta y su comprobación están pendientes de implementación. El grado de equilibrio efectivo y la precisión de las estimaciones dependerán de la muestra finalmente reclutada. Si el estudio se ejecuta, deberá planificarse y justificarse el tamaño muestral y evaluarse su potencia o precisión. El muestreo de conveniencia limita la generalización de los resultados.

### Análisis estadístico principal (ACORDADO)

Se propone un modelo lineal generalizado mixto binomial con enlace logit para analizar la probabilidad de acierto de los productos del pedido actualizado. Se registrará un resultado binario por cada producto esperado (correcto/incorrecto), conservando el número de aciertos y el número objetivo de productos por ensayo. Se incluirán como efectos fijos la modalidad, la presencia de llamada, la carga de memoria como factor de cuatro niveles y sus interacciones. Se tendrán en cuenta las medidas repetidas mediante efectos aleatorios de participante y, según la estructura final de los materiales, de producto y ensayo dentro de participante. Se especificará y comprobará la estructura de pendientes aleatorias apropiada, la convergencia y el ajuste antes del análisis definitivo.

El contraste principal estimará la diferencia entre el coste de la llamada en el mostrador y en el quiosco, en términos de probabilidades predichas promediadas de forma equilibrada sobre las cuatro cargas. La interacción modalidad × llamada × carga será una hipótesis adicional. Se informarán tamaños del efecto e intervalos de confianza del 95 %. Los modelos específicos de tiempos, errores y rendimiento telefónico, el control de multiplicidad y, en caso de ejecución, la planificación de potencia o precisión quedan pendientes. El análisis se realizará en Python, conforme al acuerdo anterior, con herramientas capaces de ajustar y verificar el modelo mixto.

## D05. Decisiones pendientes de cierre

| Área | Estado |
|---|---|
| Asignación y pilotaje | Aprobadas 16 secuencias de Williams, asignación lo más equilibrada posible según la muestra disponible y rotación independiente de materiales. Pendiente generar y verificar la tabla de asignación, las transiciones entre bloques y la duración de ensayos y descansos |
| Muestreo | De conveniencia, sin N definitivo en esta propuesta teórica. Si se ejecuta el estudio, justificar el tamaño muestral y evaluar potencia o precisión |
| Variables | Precisión proporcional, errores y rendimiento telefónico aprobados. Quedan el manual de casos ambiguos, la comprobación de fiabilidad y la agregación de puntuaciones si hay varias preguntas por ensayo |
| Plan estadístico | Aprobado el GLMM binomial como análisis principal. Pendiente especificar estructura final de efectos aleatorios, modelos secundarios y multiplicidad. La planificación muestral se reserva para una eventual ejecución |
| Llamada de solo escucha | Propuesta discutida, NO incorporada al diseño acordado |
| Criterios adicionales de selección, procedimiento ético, codificación oral, fiabilidad y custodia de datos | Pendientes de especificación |
| Documentación e implementación | Protocolo teórico consolidado y README enlazado. Se conservan las versiones anteriores. Permanecen pendientes la integración de ramas, adaptación del software y pruebas |

## Antecedentes del diseño

| Fecha | Diseño | Significado de «16» |
|---|---|---|
| 15/12/2026 | 2 × 2 × 2 × 2, con cargas de tres o seis productos y pedidos con o sin cambio | 16 condiciones en la propuesta inicial |
| 17/12/2026 | 2 × 2, con cuatro productos por pedido y cuatro repeticiones por condición | 16 ensayos experimentales distribuidos entre cuatro condiciones |
| 19/12/2026 | 2 × 2 × 4 vigente, con cargas de dos a cinco productos y una sustitución en cada ensayo | 16 condiciones, cuatro ensayos por condición (64 experimentales) y dos de práctica |

## Historial

| Fecha | Versión | Cambio |
|---|---|---|
| 19/12/2026 | 1.0 | Se registra la confirmación expresa del diseño 2 × 2 × 4 (16 condiciones) y la estructura de la llamada concurrente. Se separan las decisiones acordadas de las cuestiones pendientes. |
| 19/12/2026 | 1.1 | Se recuperan los acuerdos sobre estímulos, instrucción de cambio, presentación, respuesta, registro, muestra prevista y contrabalanceo. Se distinguen las tres versiones del diseño. |
| 19/12/2026 | 1.2 | Se aprueban cuatro bloques de 16 ensayos, cuatro repeticiones por condición, dos ensayos de práctica y tres descansos. |
| 19/12/2026 | 1.3 | Se aprueba la proporción de productos correctos del pedido confirmado como variable dependiente principal y el registro separado de adiciones. |
| 19/12/2026 | 1.4 | Se aprueba la clasificación de errores en omisión, perseveración, sustitución e intrusión, con rectificaciones separadas y reglas para evitar duplicidades. |
| 19/12/2026 | 1.5 | Se aprueba la escala ordinal de participación y pertinencia telefónica (0–2), con medidas temporales y comprobación de fiabilidad. |
| 19/12/2026 | 1.6 | Se aprueba la secuencia con dos preguntas relacionadas y actualización durante una pausa de la llamada, evitando voces superpuestas. Duraciones y control temporal sujetos a pilotaje. |
| 19/12/2026 | 1.7 | Se aprueba el contrabalanceo mediante 16 secuencias de Williams con cuatro participantes por secuencia y rotación independiente de los materiales. |
| 19/12/2026 | 1.8 | Se adopta el modelo mixto binomial para la precisión, con los tres factores, sus interacciones y contraste principal modalidad × llamada. |
| 19/12/2026 | 1.9 | Se recupera el muestreo de conveniencia y se retira la cifra fija de participantes del diseño vigente. Se mantiene el contrabalanceo de 16 secuencias con asignación equilibrada según disponibilidad. |
| 19/12/2026 | 2.0 | Se recupera en main la carta original de 18 productos de la rama pilotaje, sin modificar sus estímulos ni valoraciones. |
| 19/12/2026 | 2.1 | Se consolida el protocolo teórico en un documento independiente y se actualiza el README para distinguirlo del prototipo histórico. |

Las revisiones posteriores deberán conservar el historial y distinguir propuestas de decisiones aprobadas. Ninguna ampliación adicional del diseño se deduce automáticamente de una recomendación de auditoría.
