/* Generado desde estimulos.json. Permite abrir index.html tambien sin servidor local. */
globalThis.ESTIMULOS_FALLBACK = {
  "version": "1.0",
  "descripcion": "Experimento de memoria de trabajo en una cafetería universitaria. 16 pedidos experimentales (bloques A-D) y 2 pedidos de práctica independientes. Cada pedido contiene cuatro elementos (comida, guarnición, bebida y postre) y un cambio posterior.",
  "idioma": "es-ES",
  "categorias": [
    "comida",
    "guarnicion",
    "bebida",
    "postre"
  ],
  "items": [
    {
      "id": "hamburguesa_vegetal",
      "categoria": "comida",
      "nombre": "Hamburguesa vegetal",
      "icono": "assets/icons/hamburguesa_vegetal.png"
    },
    {
      "id": "bocadillo_pollo",
      "categoria": "comida",
      "nombre": "Bocadillo de pollo",
      "icono": "assets/icons/bocadillo_pollo.png"
    },
    {
      "id": "ensalada_cesar",
      "categoria": "comida",
      "nombre": "Ensalada César",
      "icono": "assets/icons/ensalada_cesar.png"
    },
    {
      "id": "pasta_tomate",
      "categoria": "comida",
      "nombre": "Pasta al tomate",
      "icono": "assets/icons/pasta_tomate.png"
    },
    {
      "id": "sopa_verduras",
      "categoria": "comida",
      "nombre": "Sopa de verduras",
      "icono": "assets/icons/sopa_verduras.png"
    },
    {
      "id": "wrap_atun",
      "categoria": "comida",
      "nombre": "Wrap de atún",
      "icono": "assets/icons/wrap_atun.png"
    },
    {
      "id": "tortilla_patatas",
      "categoria": "comida",
      "nombre": "Tortilla de patatas",
      "icono": "assets/icons/tortilla_patatas.png"
    },
    {
      "id": "crepe_queso",
      "categoria": "comida",
      "nombre": "Crepe de queso",
      "icono": "assets/icons/crepe_queso.png"
    },
    {
      "id": "patatas_fritas",
      "categoria": "guarnicion",
      "nombre": "Patatas fritas",
      "icono": "assets/icons/patatas_fritas.png"
    },
    {
      "id": "ensalada_verde",
      "categoria": "guarnicion",
      "nombre": "Ensalada verde",
      "icono": "assets/icons/ensalada_verde.png"
    },
    {
      "id": "arroz_integral",
      "categoria": "guarnicion",
      "nombre": "Arroz integral",
      "icono": "assets/icons/arroz_integral.png"
    },
    {
      "id": "patatas_asadas",
      "categoria": "guarnicion",
      "nombre": "Patatas asadas",
      "icono": "assets/icons/patatas_asadas.png"
    },
    {
      "id": "agua",
      "categoria": "bebida",
      "nombre": "Agua",
      "icono": "assets/icons/agua.png"
    },
    {
      "id": "zumo_naranja",
      "categoria": "bebida",
      "nombre": "Zumo de naranja",
      "icono": "assets/icons/zumo_naranja.png"
    },
    {
      "id": "cafe",
      "categoria": "bebida",
      "nombre": "Café",
      "icono": "assets/icons/cafe.png"
    },
    {
      "id": "te_verde",
      "categoria": "bebida",
      "nombre": "Té verde",
      "icono": "assets/icons/te_verde.png"
    },
    {
      "id": "refresco",
      "categoria": "bebida",
      "nombre": "Refresco",
      "icono": "assets/icons/refresco.png"
    },
    {
      "id": "leche",
      "categoria": "bebida",
      "nombre": "Leche",
      "icono": "assets/icons/leche.png"
    },
    {
      "id": "manzana",
      "categoria": "postre",
      "nombre": "Manzana",
      "icono": "assets/icons/manzana.png"
    },
    {
      "id": "tarta_chocolate",
      "categoria": "postre",
      "nombre": "Tarta de chocolate",
      "icono": "assets/icons/tarta_chocolate.png"
    },
    {
      "id": "yogur",
      "categoria": "postre",
      "nombre": "Yogur",
      "icono": "assets/icons/yogur.png"
    },
    {
      "id": "helado",
      "categoria": "postre",
      "nombre": "Helado",
      "icono": "assets/icons/helado.png"
    },
    {
      "id": "galletas",
      "categoria": "postre",
      "nombre": "Galletas",
      "icono": "assets/icons/galletas.png"
    },
    {
      "id": "flan",
      "categoria": "postre",
      "nombre": "Flan",
      "icono": "assets/icons/flan.png"
    }
  ],
  "pedidos": [
    {
      "id": "A1",
      "bloque": "A",
      "orden_bloque": 1,
      "inicial": {
        "comida": "hamburguesa_vegetal",
        "guarnicion": "patatas_fritas",
        "bebida": "agua",
        "postre": "manzana"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "bebida",
        "de": "agua",
        "a": "zumo_naranja",
        "texto": "Ah, perdón, en vez de agua, zumo de naranja."
      },
      "correcto": {
        "comida": "hamburguesa_vegetal",
        "guarnicion": "patatas_fritas",
        "bebida": "zumo_naranja",
        "postre": "manzana"
      },
      "texto_inicial": "Hola, quiero una hamburguesa vegetal, patatas fritas, agua y una manzana.",
      "audio_inicial": "assets/audio/A1_inicial.mp3",
      "audio_cambio": "assets/audio/A1_cambio.mp3"
    },
    {
      "id": "A2",
      "bloque": "A",
      "orden_bloque": 2,
      "inicial": {
        "comida": "bocadillo_pollo",
        "guarnicion": "ensalada_verde",
        "bebida": "cafe",
        "postre": "tarta_chocolate"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "postre",
        "de": "tarta_chocolate",
        "a": "yogur",
        "texto": "Ah, perdón, mejor yogur en vez de tarta de chocolate."
      },
      "correcto": {
        "comida": "bocadillo_pollo",
        "guarnicion": "ensalada_verde",
        "bebida": "cafe",
        "postre": "yogur"
      },
      "texto_inicial": "Quiero un bocadillo de pollo, ensalada verde, un café y tarta de chocolate.",
      "audio_inicial": "assets/audio/A2_inicial.mp3",
      "audio_cambio": "assets/audio/A2_cambio.mp3"
    },
    {
      "id": "A3",
      "bloque": "A",
      "orden_bloque": 3,
      "inicial": {
        "comida": "ensalada_cesar",
        "guarnicion": "arroz_integral",
        "bebida": "te_verde",
        "postre": "helado"
      },
      "cambio": {
        "tipo": "quitar",
        "categoria": "guarnicion",
        "de": "arroz_integral",
        "a": null,
        "texto": "Ah, perdón, al final sin arroz integral."
      },
      "correcto": {
        "comida": "ensalada_cesar",
        "guarnicion": null,
        "bebida": "te_verde",
        "postre": "helado"
      },
      "texto_inicial": "Una ensalada César, arroz integral, té verde y helado.",
      "audio_inicial": "assets/audio/A3_inicial.mp3",
      "audio_cambio": "assets/audio/A3_cambio.mp3"
    },
    {
      "id": "A4",
      "bloque": "A",
      "orden_bloque": 4,
      "inicial": {
        "comida": "pasta_tomate",
        "guarnicion": "patatas_asadas",
        "bebida": "refresco",
        "postre": "flan"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "bebida",
        "de": "refresco",
        "a": "agua",
        "texto": "Ah, perdón, mejor agua que refresco."
      },
      "correcto": {
        "comida": "pasta_tomate",
        "guarnicion": "patatas_asadas",
        "bebida": "agua",
        "postre": "flan"
      },
      "texto_inicial": "Pasta al tomate, patatas asadas, un refresco y flan.",
      "audio_inicial": "assets/audio/A4_inicial.mp3",
      "audio_cambio": "assets/audio/A4_cambio.mp3"
    },
    {
      "id": "B1",
      "bloque": "B",
      "orden_bloque": 1,
      "inicial": {
        "comida": "sopa_verduras",
        "guarnicion": "patatas_fritas",
        "bebida": "zumo_naranja",
        "postre": "galletas"
      },
      "cambio": {
        "tipo": "quitar",
        "categoria": "postre",
        "de": "galletas",
        "a": null,
        "texto": "Ah, perdón, sin galletas."
      },
      "correcto": {
        "comida": "sopa_verduras",
        "guarnicion": "patatas_fritas",
        "bebida": "zumo_naranja",
        "postre": null
      },
      "texto_inicial": "Sopa de verduras, patatas fritas, zumo de naranja y galletas.",
      "audio_inicial": "assets/audio/B1_inicial.mp3",
      "audio_cambio": "assets/audio/B1_cambio.mp3"
    },
    {
      "id": "B2",
      "bloque": "B",
      "orden_bloque": 2,
      "inicial": {
        "comida": "wrap_atun",
        "guarnicion": "ensalada_verde",
        "bebida": "agua",
        "postre": "yogur"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "comida",
        "de": "wrap_atun",
        "a": "tortilla_patatas",
        "texto": "Ah, perdón, mejor tortilla de patatas que el wrap de atún."
      },
      "correcto": {
        "comida": "tortilla_patatas",
        "guarnicion": "ensalada_verde",
        "bebida": "agua",
        "postre": "yogur"
      },
      "texto_inicial": "Un wrap de atún, ensalada verde, agua y yogur.",
      "audio_inicial": "assets/audio/B2_inicial.mp3",
      "audio_cambio": "assets/audio/B2_cambio.mp3"
    },
    {
      "id": "B3",
      "bloque": "B",
      "orden_bloque": 3,
      "inicial": {
        "comida": "tortilla_patatas",
        "guarnicion": "arroz_integral",
        "bebida": "cafe",
        "postre": "manzana"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "guarnicion",
        "de": "arroz_integral",
        "a": "ensalada_verde",
        "texto": "Ah, perdón, ensalada verde en vez de arroz integral."
      },
      "correcto": {
        "comida": "tortilla_patatas",
        "guarnicion": "ensalada_verde",
        "bebida": "cafe",
        "postre": "manzana"
      },
      "texto_inicial": "Tortilla de patatas, arroz integral, café y una manzana.",
      "audio_inicial": "assets/audio/B3_inicial.mp3",
      "audio_cambio": "assets/audio/B3_cambio.mp3"
    },
    {
      "id": "B4",
      "bloque": "B",
      "orden_bloque": 4,
      "inicial": {
        "comida": "crepe_queso",
        "guarnicion": "patatas_asadas",
        "bebida": "leche",
        "postre": "helado"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "bebida",
        "de": "leche",
        "a": "te_verde",
        "texto": "Ah, perdón, mejor té verde en vez de leche."
      },
      "correcto": {
        "comida": "crepe_queso",
        "guarnicion": "patatas_asadas",
        "bebida": "te_verde",
        "postre": "helado"
      },
      "texto_inicial": "Un crepe de queso, patatas asadas, leche y helado.",
      "audio_inicial": "assets/audio/B4_inicial.mp3",
      "audio_cambio": "assets/audio/B4_cambio.mp3"
    },
    {
      "id": "C1",
      "bloque": "C",
      "orden_bloque": 1,
      "inicial": {
        "comida": "hamburguesa_vegetal",
        "guarnicion": "arroz_integral",
        "bebida": "te_verde",
        "postre": "flan"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "postre",
        "de": "flan",
        "a": "tarta_chocolate",
        "texto": "Ah, perdón, tarta de chocolate en vez de flan."
      },
      "correcto": {
        "comida": "hamburguesa_vegetal",
        "guarnicion": "arroz_integral",
        "bebida": "te_verde",
        "postre": "tarta_chocolate"
      },
      "texto_inicial": "Hamburguesa vegetal, arroz integral, té verde y flan.",
      "audio_inicial": "assets/audio/C1_inicial.mp3",
      "audio_cambio": "assets/audio/C1_cambio.mp3"
    },
    {
      "id": "C2",
      "bloque": "C",
      "orden_bloque": 2,
      "inicial": {
        "comida": "bocadillo_pollo",
        "guarnicion": "patatas_fritas",
        "bebida": "agua",
        "postre": "helado"
      },
      "cambio": {
        "tipo": "quitar",
        "categoria": "bebida",
        "de": "agua",
        "a": null,
        "texto": "Ah, perdón, al final sin agua."
      },
      "correcto": {
        "comida": "bocadillo_pollo",
        "guarnicion": "patatas_fritas",
        "bebida": null,
        "postre": "helado"
      },
      "texto_inicial": "Bocadillo de pollo, patatas fritas, agua y helado.",
      "audio_inicial": "assets/audio/C2_inicial.mp3",
      "audio_cambio": "assets/audio/C2_cambio.mp3"
    },
    {
      "id": "C3",
      "bloque": "C",
      "orden_bloque": 3,
      "inicial": {
        "comida": "ensalada_cesar",
        "guarnicion": "patatas_asadas",
        "bebida": "zumo_naranja",
        "postre": "yogur"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "comida",
        "de": "ensalada_cesar",
        "a": "sopa_verduras",
        "texto": "Ah, perdón, mejor sopa de verduras que la ensalada César."
      },
      "correcto": {
        "comida": "sopa_verduras",
        "guarnicion": "patatas_asadas",
        "bebida": "zumo_naranja",
        "postre": "yogur"
      },
      "texto_inicial": "Ensalada César, patatas asadas, zumo de naranja y yogur.",
      "audio_inicial": "assets/audio/C3_inicial.mp3",
      "audio_cambio": "assets/audio/C3_cambio.mp3"
    },
    {
      "id": "C4",
      "bloque": "C",
      "orden_bloque": 4,
      "inicial": {
        "comida": "pasta_tomate",
        "guarnicion": "ensalada_verde",
        "bebida": "cafe",
        "postre": "galletas"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "guarnicion",
        "de": "ensalada_verde",
        "a": "patatas_fritas",
        "texto": "Ah, perdón, patatas fritas en vez de ensalada verde."
      },
      "correcto": {
        "comida": "pasta_tomate",
        "guarnicion": "patatas_fritas",
        "bebida": "cafe",
        "postre": "galletas"
      },
      "texto_inicial": "Pasta al tomate, ensalada verde, café y galletas.",
      "audio_inicial": "assets/audio/C4_inicial.mp3",
      "audio_cambio": "assets/audio/C4_cambio.mp3"
    },
    {
      "id": "D1",
      "bloque": "D",
      "orden_bloque": 1,
      "inicial": {
        "comida": "sopa_verduras",
        "guarnicion": "arroz_integral",
        "bebida": "refresco",
        "postre": "manzana"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "bebida",
        "de": "refresco",
        "a": "agua",
        "texto": "Ah, perdón, mejor agua que refresco."
      },
      "correcto": {
        "comida": "sopa_verduras",
        "guarnicion": "arroz_integral",
        "bebida": "agua",
        "postre": "manzana"
      },
      "texto_inicial": "Sopa de verduras, arroz integral, refresco y manzana.",
      "audio_inicial": "assets/audio/D1_inicial.mp3",
      "audio_cambio": "assets/audio/D1_cambio.mp3"
    },
    {
      "id": "D2",
      "bloque": "D",
      "orden_bloque": 2,
      "inicial": {
        "comida": "wrap_atun",
        "guarnicion": "patatas_asadas",
        "bebida": "leche",
        "postre": "tarta_chocolate"
      },
      "cambio": {
        "tipo": "quitar",
        "categoria": "postre",
        "de": "tarta_chocolate",
        "a": null,
        "texto": "Ah, perdón, sin tarta de chocolate."
      },
      "correcto": {
        "comida": "wrap_atun",
        "guarnicion": "patatas_asadas",
        "bebida": "leche",
        "postre": null
      },
      "texto_inicial": "Wrap de atún, patatas asadas, leche y tarta de chocolate.",
      "audio_inicial": "assets/audio/D2_inicial.mp3",
      "audio_cambio": "assets/audio/D2_cambio.mp3"
    },
    {
      "id": "D3",
      "bloque": "D",
      "orden_bloque": 3,
      "inicial": {
        "comida": "tortilla_patatas",
        "guarnicion": "patatas_fritas",
        "bebida": "agua",
        "postre": "helado"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "comida",
        "de": "tortilla_patatas",
        "a": "bocadillo_pollo",
        "texto": "Ah, perdón, mejor bocadillo de pollo que la tortilla."
      },
      "correcto": {
        "comida": "bocadillo_pollo",
        "guarnicion": "patatas_fritas",
        "bebida": "agua",
        "postre": "helado"
      },
      "texto_inicial": "Tortilla de patatas, patatas fritas, agua y helado.",
      "audio_inicial": "assets/audio/D3_inicial.mp3",
      "audio_cambio": "assets/audio/D3_cambio.mp3"
    },
    {
      "id": "D4",
      "bloque": "D",
      "orden_bloque": 4,
      "inicial": {
        "comida": "crepe_queso",
        "guarnicion": "ensalada_verde",
        "bebida": "zumo_naranja",
        "postre": "galletas"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "guarnicion",
        "de": "ensalada_verde",
        "a": "arroz_integral",
        "texto": "Ah, perdón, arroz integral en vez de ensalada verde."
      },
      "correcto": {
        "comida": "crepe_queso",
        "guarnicion": "arroz_integral",
        "bebida": "zumo_naranja",
        "postre": "galletas"
      },
      "texto_inicial": "Crepe de queso, ensalada verde, zumo de naranja y galletas.",
      "audio_inicial": "assets/audio/D4_inicial.mp3",
      "audio_cambio": "assets/audio/D4_cambio.mp3"
    }
  ],
  "practica": [
    {
      "id": "P1",
      "bloque": "PRACTICA",
      "orden_bloque": 1,
      "interfaz": "quiosco",
      "inicial": {
        "comida": "bocadillo_pollo",
        "guarnicion": "patatas_asadas",
        "bebida": "agua",
        "postre": "manzana"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "bebida",
        "de": "agua",
        "a": "cafe",
        "texto": "Ah, perdón, mejor un café en vez de agua."
      },
      "correcto": {
        "comida": "bocadillo_pollo",
        "guarnicion": "patatas_asadas",
        "bebida": "cafe",
        "postre": "manzana"
      },
      "texto_inicial": "Quiero un bocadillo de pollo, patatas asadas, agua y una manzana.",
      "audio_inicial": "assets/audio/P1_inicial.mp3",
      "audio_cambio": "assets/audio/P1_cambio.mp3"
    },
    {
      "id": "P2",
      "bloque": "PRACTICA",
      "orden_bloque": 2,
      "interfaz": "mostrador",
      "inicial": {
        "comida": "ensalada_cesar",
        "guarnicion": "arroz_integral",
        "bebida": "zumo_naranja",
        "postre": "yogur"
      },
      "cambio": {
        "tipo": "sustituir",
        "categoria": "postre",
        "de": "yogur",
        "a": "helado",
        "texto": "Ah, perdón, mejor helado que yogur."
      },
      "correcto": {
        "comida": "ensalada_cesar",
        "guarnicion": "arroz_integral",
        "bebida": "zumo_naranja",
        "postre": "helado"
      },
      "texto_inicial": "Ensalada César, arroz integral, zumo de naranja y yogur.",
      "audio_inicial": "assets/audio/P2_inicial.mp3",
      "audio_cambio": "assets/audio/P2_cambio.mp3"
    }
  ],
  "diseno": {
    "condiciones": [
      {
        "id": "mostrador_sin_llamada",
        "interfaz": "mostrador",
        "llamada": false,
        "etiqueta": "Mostrador · sin llamada"
      },
      {
        "id": "mostrador_con_llamada",
        "interfaz": "mostrador",
        "llamada": true,
        "etiqueta": "Mostrador · con llamada"
      },
      {
        "id": "quiosco_sin_llamada",
        "interfaz": "quiosco",
        "llamada": false,
        "etiqueta": "Quiosco · sin llamada"
      },
      {
        "id": "quiosco_con_llamada",
        "interfaz": "quiosco",
        "llamada": true,
        "etiqueta": "Quiosco · con llamada"
      }
    ],
    "williams": [
      [
        "A",
        "B",
        "C",
        "D"
      ],
      [
        "B",
        "A",
        "D",
        "C"
      ],
      [
        "C",
        "D",
        "A",
        "B"
      ],
      [
        "D",
        "C",
        "B",
        "A"
      ]
    ],
    "ensayos_por_condicion": 4,
    "intervalo_pre_senal_ms": 2000,
    "pausa_entre_audios_ms": 700
  },
  "llamada": {
    "descripcion": "Conversación telefónica provisional generada con voz local. En el modo dirigido, una confederada puede activar cada frase en directo con las teclas 1-7.",
    "audio": [
      {
        "id": "L1",
        "archivo": "assets/audio/llamada_1.mp3",
        "texto": "¿Oye, estás ya en la cafetería? Es que no te oigo bien."
      },
      {
        "id": "L2",
        "archivo": "assets/audio/llamada_2.mp3",
        "texto": "Sí, sí, te escucho. ¿Has visto el correo de la profesora?"
      },
      {
        "id": "L3",
        "archivo": "assets/audio/llamada_3.mp3",
        "texto": "Espera, que hay mucho ruido. ¿Qué me decías del trabajo?"
      },
      {
        "id": "L4",
        "archivo": "assets/audio/llamada_4.mp3",
        "texto": "Vale, vale. Y luego, ¿quedamos en la biblioteca?"
      },
      {
        "id": "L5",
        "archivo": "assets/audio/llamada_5.mp3",
        "texto": "No, mejor a las cinco, que tengo clase hasta las cuatro."
      },
      {
        "id": "L6",
        "archivo": "assets/audio/llamada_6.mp3",
        "texto": "Oye, ¿y al final vas a ir al seminario del jueves?"
      },
      {
        "id": "L7",
        "archivo": "assets/audio/llamada_7.mp3",
        "texto": "Perfecto. Pues nada, hablamos luego. ¡Que aproveche!"
      }
    ]
  }
};
