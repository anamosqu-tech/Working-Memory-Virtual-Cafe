> Archivo histórico de la primera demostración. El [protocolo vigente](Procedimiento_Cafeteria_Virtual_Pilotaje.md) describe dos hablantes y el sistema de audio integrado del visor.

# Guion maestro de voces

Generado desde `estimulos.json`. **No editar a mano**: si cambia un pedido, vuelve a ejecutar `python3 scripts/guion_voces.py`.

Una sola voz femenina, cercana y natural, graba todos los pedidos y cambios. La conversación telefónica la graba **otra persona** (la confederada), con el mismo micro; el filtro de teléfono se aplica después, no al grabar.

## Antes de grabar

- Un archivo por línea, con el nombre exacto de la tabla.
- Sin música ni ruido de fondo. Sala pequeña con textiles, no cocina ni baño.
- Micro a 15–20 cm, ligeramente fuera del eje, sin soplar las consonantes.
- 48 kHz, 24 bits, WAV. El script de preparación lo convierte a MP3 mono.
- Deja 1 s de silencio al principio y al final de cada toma.
- Si una toma sale mal, repítela entera: no cortes a mitad de frase.

## Pedidos experimentales

| Archivo | Texto | Palabras | Objetivo | Nota |
|---|---|---:|---|---|
| `A1_inicial.mp3` | Hola, quiero una hamburguesa vegetal, patatas fritas, agua y una manzana. | 11 | 3.6–5.1 s | Pedido inicial |
| `A1_cambio.mp3` | Ah, perdón, en vez de agua, zumo de naranja. | 9 | 2.9–4.2 s | Cambio |
| `A2_inicial.mp3` | Quiero un bocadillo de pollo, ensalada verde, un café y tarta de chocolate. | 13 | 4.2–6.0 s | Pedido inicial |
| `A2_cambio.mp3` | Ah, perdón, mejor yogur en vez de tarta de chocolate. | 10 | 3.3–4.6 s | Cambio |
| `A3_inicial.mp3` | Una ensalada César, arroz integral, té verde y helado. | 9 | 2.9–4.2 s | Pedido inicial |
| `A3_cambio.mp3` | Ah, perdón, al final sin arroz integral. | 7 | 2.3–3.2 s | Cambio |
| `A4_inicial.mp3` | Pasta al tomate, patatas asadas, un refresco y flan. | 9 | 2.9–4.2 s | Pedido inicial |
| `A4_cambio.mp3` | Ah, perdón, mejor agua que refresco. | 6 | 2.0–2.8 s | Cambio |
| `B1_inicial.mp3` | Sopa de verduras, patatas fritas, zumo de naranja y galletas. | 10 | 3.3–4.6 s | Pedido inicial |
| `B1_cambio.mp3` | Ah, perdón, sin galletas. | 4 | 1.4–1.9 s | Cambio |
| `B2_inicial.mp3` | Un wrap de atún, ensalada verde, agua y yogur. | 9 | 2.9–4.2 s | Pedido inicial |
| `B2_cambio.mp3` | Ah, perdón, mejor tortilla de patatas que el wrap de atún. | 11 | 3.6–5.1 s | Cambio |
| `B3_inicial.mp3` | Tortilla de patatas, arroz integral, café y una manzana. | 9 | 2.9–4.2 s | Pedido inicial |
| `B3_cambio.mp3` | Ah, perdón, ensalada verde en vez de arroz integral. | 9 | 2.9–4.2 s | Cambio |
| `B4_inicial.mp3` | Un crepe de queso, patatas asadas, leche y helado. | 9 | 2.9–4.2 s | Pedido inicial |
| `B4_cambio.mp3` | Ah, perdón, mejor té verde en vez de leche. | 9 | 2.9–4.2 s | Cambio |
| `C1_inicial.mp3` | Hamburguesa vegetal, arroz integral, té verde y flan. | 8 | 2.6–3.7 s | Pedido inicial |
| `C1_cambio.mp3` | Ah, perdón, tarta de chocolate en vez de flan. | 9 | 2.9–4.2 s | Cambio |
| `C2_inicial.mp3` | Bocadillo de pollo, patatas fritas, agua y helado. | 8 | 2.6–3.7 s | Pedido inicial |
| `C2_cambio.mp3` | Ah, perdón, al final sin agua. | 6 | 2.0–2.8 s | Cambio |
| `C3_inicial.mp3` | Ensalada César, patatas asadas, zumo de naranja y yogur. | 9 | 2.9–4.2 s | Pedido inicial |
| `C3_cambio.mp3` | Ah, perdón, mejor sopa de verduras que la ensalada César. | 10 | 3.3–4.6 s | Cambio |
| `C4_inicial.mp3` | Pasta al tomate, ensalada verde, café y galletas. | 8 | 2.6–3.7 s | Pedido inicial |
| `C4_cambio.mp3` | Ah, perdón, patatas fritas en vez de ensalada verde. | 9 | 2.9–4.2 s | Cambio |
| `D1_inicial.mp3` | Sopa de verduras, arroz integral, refresco y manzana. | 8 | 2.6–3.7 s | Pedido inicial |
| `D1_cambio.mp3` | Ah, perdón, mejor agua que refresco. | 6 | 2.0–2.8 s | Cambio |
| `D2_inicial.mp3` | Wrap de atún, patatas asadas, leche y tarta de chocolate. | 10 | 3.3–4.6 s | Pedido inicial |
| `D2_cambio.mp3` | Ah, perdón, sin tarta de chocolate. | 6 | 2.0–2.8 s | Cambio |
| `D3_inicial.mp3` | Tortilla de patatas, patatas fritas, agua y helado. | 8 | 2.6–3.7 s | Pedido inicial |
| `D3_cambio.mp3` | Ah, perdón, mejor bocadillo de pollo que la tortilla. | 9 | 2.9–4.2 s | Cambio |
| `D4_inicial.mp3` | Crepe de queso, ensalada verde, zumo de naranja y galletas. | 10 | 3.3–4.6 s | Pedido inicial |
| `D4_cambio.mp3` | Ah, perdón, arroz integral en vez de ensalada verde. | 9 | 2.9–4.2 s | Cambio |

## Práctica

| Archivo | Texto | Palabras | Objetivo | Nota |
|---|---|---:|---|---|
| `P1_inicial.mp3` | Quiero un bocadillo de pollo, patatas asadas, agua y una manzana. | 11 | 3.6–5.1 s | Práctica · pedido inicial |
| `P1_cambio.mp3` | Ah, perdón, mejor un café en vez de agua. | 9 | 2.9–4.2 s | Práctica · cambio |
| `P2_inicial.mp3` | Ensalada César, arroz integral, zumo de naranja y yogur. | 9 | 2.9–4.2 s | Práctica · pedido inicial |
| `P2_cambio.mp3` | Ah, perdón, mejor helado que yogur. | 6 | 2.0–2.8 s | Práctica · cambio |

## Conversación telefónica (confederada)

Misma voz en las siete frases. Se graban seguidas, en el mismo sitio, para que suenen como una llamada real. El filtro telefónico lo aplica `preparar_voces.py`.

| Archivo | Texto | Palabras | Objetivo | Nota |
|---|---|---:|---|---|
| `llamada_1.mp3` | ¿Oye, estás ya en la cafetería? Es que no te oigo bien. | 12 | 3.9–5.5 s | Llamada |
| `llamada_2.mp3` | Sí, sí, te escucho. ¿Has visto el correo de la profesora? | 11 | 3.6–5.1 s | Llamada |
| `llamada_3.mp3` | Espera, que hay mucho ruido. ¿Qué me decías del trabajo? | 10 | 3.3–4.6 s | Llamada |
| `llamada_4.mp3` | Vale, vale. Y luego, ¿quedamos en la biblioteca? | 8 | 2.6–3.7 s | Llamada |
| `llamada_5.mp3` | No, mejor a las cinco, que tengo clase hasta las cuatro. | 11 | 3.6–5.1 s | Llamada |
| `llamada_6.mp3` | Oye, ¿y al final vas a ir al seminario del jueves? | 11 | 3.6–5.1 s | Llamada |
| `llamada_7.mp3` | Perfecto. Pues nada, hablamos luego. ¡Que aproveche! | 7 | 2.3–3.2 s | Llamada |

## Pronunciación

- **Aquarius**: a-KWA-rius, no «acuarius».
- **Baguette**: ba-GET, con la t final suave.
- **Croissant**: krua-SÁN.
- **Coca-Cola**: co-ca-CO-la, sin alargar la primera sílaba.
- Los precios y las marcas no se leen: solo se nombran los productos.

## Pendiente

El pedido **A1** sigue pendiente de decisión: el guion actual nombra cuatro productos, pero el quiosco real no permite elegir patatas fritas sueltas ni manzana. No grabar A1 hasta que se cierre esa decisión (ver `docs/PENDIENTES.md`).

