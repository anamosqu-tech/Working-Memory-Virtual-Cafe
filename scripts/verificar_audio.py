#!/usr/bin/env python3
"""Verifica que todos los audios de la demo existen y cumplen el formato.

Uso:
    python3 scripts/verificar_audio.py
    python3 scripts/verificar_audio.py --rapido   # sin medir volumen

Comprueba:
- que cada archivo referenciado en estimulos.json existe;
- duración dentro del rango de su tipo;
- 44,1 kHz, mono, MP3;
- volumen integrado cerca de -18 LUFS y pico por debajo de -1 dBTP.

Devuelve código 1 si hay algún fallo bloqueante.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "estimulos.json").read_text(encoding="utf-8"))
MANIFEST = ROOT / "assets" / "audio" / "manifest.json"

RANGOS = {
    "inicial": (2.0, 8.5),
    "cambio": (1.2, 6.0),
    "llamada": (1.5, 7.0),
}
LUFS_OBJETIVO = -18.0
LUFS_TOLERANCIA = 2.5
TP_MAXIMO = -1.0


def tipo_de(nombre: str) -> str:
    if nombre.startswith("llamada_"):
        return "llamada"
    if nombre.endswith("_inicial"):
        return "inicial"
    if nombre.endswith("_cambio"):
        return "cambio"
    return "otro"


def esperados() -> list[tuple[str, Path, str]]:
    salida = []
    for pedido in DATA["pedidos"] + DATA["practica"]:
        pid = pedido["id"]
        salida.append((f"{pid}_inicial", ROOT / "assets/audio" / f"{pid}_inicial.mp3", "inicial"))
        salida.append((f"{pid}_cambio", ROOT / "assets/audio" / f"{pid}_cambio.mp3", "cambio"))
    for linea in DATA["llamada"]["audio"]:
        ruta = ROOT / linea["archivo"]
        salida.append((ruta.stem, ruta, "llamada"))
    return salida


def ffprobe(ruta: Path) -> dict:
    salida = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "a:0",
         "-show_entries", "stream=sample_rate,channels,bit_rate,codec_name",
         "-show_entries", "format=duration", "-of", "json", str(ruta)],
        text=True,
    )
    datos = json.loads(salida)
    stream = datos["streams"][0]
    return {
        "duracion": round(float(datos["format"]["duration"]), 3),
        "hz": int(stream.get("sample_rate", 0)),
        "canales": int(stream.get("channels", 0)),
        "bitrate": int(stream.get("bit_rate", 0) or 0),
        "codec": stream.get("codec_name", "?"),
    }


def medir_volumen(ruta: Path) -> tuple[float, float]:
    proceso = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(ruta),
         "-af", "loudnorm=I=-18:TP=-1.5:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    inicio = proceso.stderr.rfind("{")
    datos, _ = json.JSONDecoder().raw_decode(proceso.stderr[inicio:])
    return float(datos["input_i"]), float(datos["input_tp"])


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--rapido", action="store_true", help="No medir volumen")
    args = parser.parse_args()

    filas = []
    fallos = 0
    avisos = 0

    for nombre, ruta, tipo in esperados():
        if not ruta.exists():
            filas.append((nombre, "FALTA", "—", "—", "—", "no existe"))
            fallos += 1
            continue
        datos = ffprobe(ruta)
        problemas = []
        minimo, maximo = RANGOS.get(tipo, (1.0, 10.0))
        if not (minimo <= datos["duracion"] <= maximo):
            problemas.append(f"duración {datos['duracion']} s fuera de {minimo}–{maximo}")
        if datos["hz"] != 44100:
            problemas.append(f"{datos['hz']} Hz")
        if datos["canales"] != 1:
            problemas.append(f"{datos['canales']} canales")
        if datos["codec"] != "mp3":
            problemas.append(datos["codec"])
        lufs = tp = None
        if not args.rapido:
            try:
                lufs, tp = medir_volumen(ruta)
            except Exception as error:  # noqa: BLE001
                problemas.append(f"no se pudo medir volumen ({error})")
            else:
                if abs(lufs - LUFS_OBJETIVO) > LUFS_TOLERANCIA:
                    problemas.append(f"{lufs:.1f} LUFS")
                if tp > TP_MAXIMO:
                    problemas.append(f"pico {tp:.1f} dBTP")
        if problemas:
            avisos += 1
            estado = "revisar"
            detalle = ", ".join(problemas)
        else:
            estado = "ok"
            detalle = ""
        filas.append((nombre, estado, f"{datos['duracion']:.2f} s",
                      f"{lufs:.1f}" if lufs is not None else "—",
                      f"{tp:.1f}" if tp is not None else "—", detalle))

    ancho = max(len(f[0]) for f in filas) + 2
    print(f"{'archivo'.ljust(ancho)} {'estado':8} {'dur':>8} {'LUFS':>7} {'dBTP':>6}  detalle")
    print("-" * (ancho + 42))
    for nombre, estado, dur, lufs, tp, detalle in filas:
        print(f"{nombre.ljust(ancho)} {estado:8} {dur:>8} {lufs:>7} {tp:>6}  {detalle}")

    total = len(filas)
    correctos = total - fallos - avisos
    print(f"\n{correctos}/{total} correctos · {avisos} para revisar · {fallos} faltan")
    humano = ROOT / "assets" / "audio" / "manifest_humano.json"
    if humano.exists():
        try:
            datos = json.loads(humano.read_text(encoding="utf-8")).get("archivos", {})
            print(f"Audio humano preparado: {len(datos)}/{total} archivos.")
        except json.JSONDecodeError:
            pass
    elif MANIFEST.exists():
        try:
            manifiesto = json.loads(MANIFEST.read_text(encoding="utf-8"))
            if manifiesto.get("generado_con", "").startswith("say"):
                print("Aviso: los audios actuales son provisionales (say). "
                      "Sustituir con `scripts/preparar_voces.py --dest demo`.")
        except json.JSONDecodeError:
            pass

    escribir_markdown(filas, correctos, avisos, fallos)
    return 1 if fallos else 0


def escribir_markdown(filas, correctos, avisos, fallos) -> None:
    lineas = [
        "# Verificación de audio\n",
        "| Archivo | Estado | Duración | LUFS | dBTP | Detalle |",
        "|---|---|---:|---:|---:|---|",
    ]
    for nombre, estado, dur, lufs, tp, detalle in filas:
        lineas.append(f"| `{nombre}.mp3` | {estado} | {dur} | {lufs} | {tp} | {detalle} |")
    lineas.append(f"\n**{correctos} correctos · {avisos} para revisar · {fallos} faltan**")
    (ROOT / "grabaciones").mkdir(exist_ok=True)
    (ROOT / "grabaciones" / "VERIFICACION.md").write_text("\n".join(lineas) + "\n", encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
