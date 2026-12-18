# Cafetería virtual · Lista de trabajo del equipo

**17 de diciembre de 2026 · Documento interno, fuera del manuscrito**

## Antes del pilotaje

- [ ] Preparar 16 pedidos experimentales y dos de práctica, con cuatro productos distintos y una sustitución por pedido. Revisar la respuesta correcta de cada ensayo.
- [ ] Tabular las seis categorías, la posición del elemento sustituido y los conjuntos de pedidos. Comprobar el equilibrio por modalidad y llamada. Hay 64 posiciones de producto en 16 ensayos, por lo que las seis categorías no pueden aparecer exactamente el mismo número de veces en una sesión. Compensar las diferencias entre versiones.
- [ ] Preparar ocho preguntas abiertas experimentales y una de práctica. Medir su duración real y elegir un intervalo común inicial que admita la más larga. Ajustar el inicio de cada pregunta para que termine en la señal.
- [ ] Especificar antes del piloto qué proporción de ensayos con coincidencia temporal se considerará suficiente por modalidad. Definir el denominador, cómo clasificar «sin oportunidad» y qué se revisará si no se alcanza el criterio.
- [ ] Preparar el consentimiento específico para el audio y el plan de custodia, acceso, seudonimización y eliminación. Comprobar la sincronización de audio, selecciones, señal y confirmación.

## Cambios pendientes del programa

La [versión auditada de GitHub](https://github.com/anamosqu-tech/Working-Memory-Virtual-Cafe/tree/3a8ff28c899fefb620fd8a0c4438c9cd9d68886c) utiliza otra cronología, incluye eliminaciones y mantiene fijo el orden de las condiciones. Esta observación describe la instantánea del 17 de diciembre, no una revisión posterior.

- [ ] Implementar la cronología revisada, la carta fotográfica equivalente, el botón común y una práctica con llamada.
  - Hecho en la rama `cronologia-y-asignacion`: intervalo común configurable (`intervalo_comun_ms`, 2000 ms provisional), programación de la pregunta para que termine en la señal (`audio_pregunta` por pedido, opcional) y práctica con llamada en una de las dos modalidades.
  - Falta: grabar las ocho preguntas más la de práctica y añadir su ruta en `estimulos.json`. Sin `audio_pregunta` la llamada sigue empezando con la señal. Falta también la carta fotográfica en el mostrador y el botón de confirmación común dentro de la escena (hoy el mostrador se confirma con ESPACIO o el panel del experimentador y el quiosco pasa por un resumen).
- [x] Separar el orden de las cuatro condiciones de las cuatro rotaciones de materiales. Verificar las 16 combinaciones de asignación, con cuatro participantes por combinación. (Rama `cronologia-y-asignacion`, con pruebas automáticas; el CSV incluye `rotacion_materiales`.)
- [ ] Comprobar que se exportan los aciertos y adiciones, la participación telefónica y las marcas temporales. Revisar el reinicio del panel del camarero.
  - Hecho: si falla el guardado el ensayo ya no se muestra como guardado. Aparece un aviso con reintento y descarga de las filas de la sesión.
  - Falta: aciertos por producto, adiciones y marcas temporales sincronizadas (el CSV sigue contando errores por las cuatro categorías antiguas).
- [ ] Probar una sesión completa con datos ficticios en el equipo previsto. Comparar las 18 filas esperadas con el CSV tras recargar el navegador.

## Decisiones por confirmar antes de seguir programando

- [ ] Auriculares frente al sonido integrado del visor. El procedimiento y la interfaz siguen diciendo «auriculares». Si se cambia, hay que actualizar ambos.
- [ ] Retención entre el pedido y su actualización: el código usa ahora 2 s, como el protocolo (antes 700 ms). Confirmar el valor tras el pilotaje.
- [ ] Qué hacer si una pregunta de la llamada dura más que el intervalo común. El programa detiene el ensayo con un aviso. Alternativa: alargar el intervalo o acortar la pregunta.

## Para el artículo

- [ ] Elegir la alteración del sistema nervioso central que contextualizará la memoria de trabajo en la introducción. La esquizofrenia se consideró como posibilidad. La muestra propuesta es sana y no permite inferencias clínicas.
- [ ] Justificar el tamaño muestral para la interacción principal. La compatibilidad con el contrabalanceo no acredita potencia estadística.
- [ ] Incorporar las referencias completas en APA 7 a la bibliografía general. Documentar los tiempos definitivos solo después del pilotaje.
