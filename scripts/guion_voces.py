#!/usr/bin/env python3
"""Genera el guion maestro de voces a partir de estimulos.json.

Uso:
    python3 scripts/guion_voces.py

Escribe docs/GUION_VOCES.md. El guion es la fuente única para grabar: una línea
por archivo, con el texto exacto, la duración orientativa y la nota de locución.
"""
from __future__ import annotations

import json
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "estimulos.json").read_text(encoding="utf-8"))
OUT = ROOT / "docs" / "GUION_VOCES.md"

# Ritmo natural de locución: ~2,6 palabras por segundo.
WPS = 2.6


def palabras(texto: str) -> int:
    limpio = "".join(
        c for c in unicodedata.normalize("NFD", texto.lower())
        if unicodedata.category(c) != "Mn"
    )
    return len([p for p in limpio.replace("¿", " ").replace("?", " ").split() if p])


def objetivo(texto: str, minimo: float = 1.5) -> tuple[float, float]:
    """Devuelve (minimo, maximo) razonable en segundos para una línea."""
    centro = max(minimo, palabras(texto) / WPS)
    return round(centro * 0.85, 1), round(centro * 1.2, 1)


def fila(archivo: str, texto: str, nota: str) -> str:
    lo, hi = objetivo(texto, 1.6)
    return f"| `{archivo}` | {texto} | {palabras(texto)} | {lo}–{hi} s | {nota} |"


def main() -> None:
    lineas: list[str] = []
    lineas.append("# Guion maestro de voces\n")
    lineas.append(
        "Generado desde `estimulos.json`. **No editar a mano**: si cambia un pedido, "
        "vuelve a ejecutar `python3 scripts/guion_voces.py`.\n"
    )
    lineas.append(
        "Una sola voz femenina, cercana y natural, graba todos los pedidos y cambios. "
        "La conversación telefónica la graba **otra persona** (la confederada), con el "
        "mismo micro; el filtro de teléfono se aplica después, no al grabar.\n"
    )
    lineas.append("## Antes de grabar\n")
    lineas.append("- Un archivo por línea, con el nombre exacto de la tabla.")
    lineas.append("- Sin música ni ruido de fondo. Sala pequeña con textiles, no cocina ni baño.")
    lineas.append("- Micro a 15–20 cm, ligeramente fuera del eje, sin soplar las consonantes.")
    lineas.append("- 48 kHz, 24 bits, WAV. El script de preparación lo convierte a MP3 mono.")
    lineas.append("- Deja 1 s de silencio al principio y al final de cada toma.")
    lineas.append("- Si una toma sale mal, repítela entera: no cortes a mitad de frase.\n")
    lineas.append("## Pedidos experimentales\n")
    lineas.append("| Archivo | Texto | Palabras | Objetivo | Nota |")
    lineas.append("|---|---|---:|---|---|")

    for pedido in DATA["pedidos"]:
        pid = pedido["id"]
        lineas.append(fila(f"{pid}_inicial.mp3", pedido["texto_inicial"], "Pedido inicial"))
        lineas.append(fila(f"{pid}_cambio.mp3", pedido["cambio"]["texto"], "Cambio"))

    lineas.append("\n## Práctica\n")
    lineas.append("| Archivo | Texto | Palabras | Objetivo | Nota |")
    lineas.append("|---|---|---:|---|---|")
    for pedido in DATA["practica"]:
        pid = pedido["id"]
        lineas.append(fila(f"{pid}_inicial.mp3", pedido["texto_inicial"], "Práctica · pedido inicial"))
        lineas.append(fila(f"{pid}_cambio.mp3", pedido["cambio"]["texto"], "Práctica · cambio"))

    lineas.append("\n## Conversación telefónica (confederada)\n")
    lineas.append(
        "Misma voz en las siete frases. Se graban seguidas, en el mismo sitio, para que "
        "suenen como una llamada real. El filtro telefónico lo aplica `preparar_voces.py`.\n"
    )
    lineas.append("| Archivo | Texto | Palabras | Objetivo | Nota |")
    lineas.append("|---|---|---:|---|---|")
    for linea in DATA["llamada"]["audio"]:
        nombre = Path(linea["archivo"]).name
        lineas.append(fila(nombre, linea["texto"], "Llamada"))

    lineas.append("\n## Pronunciación\n")
    lineas.append("- **Aquarius**: a-KWA-rius, no «acuarius».")
    lineas.append("- **Baguette**: ba-GET, con la t final suave.")
    lineas.append("- **Croissant**: krua-SÁN.")
    lineas.append("- **Coca-Cola**: co-ca-CO-la, sin alargar la primera sílaba.")
    lineas.append("- Los precios y las marcas no se leen: solo se nombran los productos.\n")

    lineas.append("## Pendiente\n")
    lineas.append(
        "El pedido **A1** sigue pendiente de decisión: el guion actual nombra cuatro "
        "productos, pero el quiosco real no permite elegir patatas fritas sueltas ni "
        "manzana. No grabar A1 hasta que se cierre esa decisión (ver `docs/PENDIENTES.md`).\n"
    )

    OUT.write_text("\n".join(lineas), encoding="utf-8")
    total = len(DATA["pedidos"]) * 2 + len(DATA["practica"]) * 2 + len(DATA["llamada"]["audio"])
    print(f"Escrito {OUT} con {total} líneas de voz.")


if __name__ == "__main__":
    main()
