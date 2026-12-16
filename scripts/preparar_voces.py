#!/usr/bin/env python3
"""Prepara las grabaciones humanas para la demo.

Flujo:
    grabaciones/bruto/A1_inicial.wav  ->  assets/audio/A1_inicial.mp3

- Recorta el silencio de los extremos y deja 0,25 s al principio y al final.
- Normaliza a -18 LUFS (dos pasadas), pico máximo -1,5 dBTP.
- Convierte a mono, 44,1 kHz, MP3 128 kbps.
- Aplica filtro telefónico solo a las líneas `llamada_*`.
- Comprueba duración y avisa si se sale del rango esperado.

Uso:
    python3 scripts/preparar_voces.py --dry-run
    python3 scripts/preparar_voces.py
    python3 scripts/preparar_voces.py --dest demo
    python3 scripts/preparar_voces.py --solo A1_inicial A1_cambio

Sin `--dest demo` escribe en `grabaciones/procesadas/` y no toca la demo.
Con `--dest demo` sustituye los audios de `assets/audio/`, guardando una copia
del anterior en `assets/audio/provisional/` la primera vez.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "estimulos.json").read_text(encoding="utf-8"))
BRUTO = ROOT / "grabaciones" / "bruto"
PROCESADAS = ROOT / "grabaciones" / "procesadas"
DEMO = ROOT / "assets" / "audio"
PROVISIONAL = DEMO / "provisional"
EXTENSIONES = {".wav", ".m4a", ".aiff", ".aif", ".mp3", ".flac", ".ogg", ".caf"}

# Rango orientativo por tipo de línea (segundos).
RANGOS = {
    "inicial": (2.0, 8.5),
    "cambio": (1.2, 6.0),
    "llamada": (1.5, 7.0),
}


def normalizar_nombre(ruta: Path) -> str:
    """A1 inicial.wav, A1-inicial.m4a y A1_inicial.wav -> A1_inicial."""
    tallo = ruta.stem.strip()
    tallo = re.sub(r"[\s\-]+", "_", tallo)
    tallo = re.sub(r"_+", "_", tallo).strip("_")
    return tallo


def tipo_de(nombre: str) -> str:
    if nombre.startswith("llamada_"):
        return "llamada"
    if nombre.endswith("_inicial"):
        return "inicial"
    if nombre.endswith("_cambio"):
        return "cambio"
    return "otro"


def esperados() -> dict[str, dict]:
    """Nombre lógico -> {texto, tipo, referencia}."""
    salida: dict[str, dict] = {}
    for pedido in DATA["pedidos"] + DATA["practica"]:
        pid = pedido["id"]
        salida[f"{pid}_inicial"] = {"texto": pedido["texto_inicial"], "tipo": "inicial"}
        salida[f"{pid}_cambio"] = {"texto": pedido["cambio"]["texto"], "tipo": "cambio"}
    for linea in DATA["llamada"]["audio"]:
        salida[Path(linea["archivo"]).stem] = {"texto": linea["texto"], "tipo": "llamada"}
    return salida


def ffprobe_duracion(ruta: Path) -> float:
    salida = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", str(ruta)],
        text=True,
    )
    return round(float(salida.strip()), 3)


def medir_loudnorm(ruta: Path, cadena: str) -> dict:
    """Primera pasada de loudnorm: devuelve las medidas reales."""
    proceso = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(ruta), "-af",
         f"{cadena}loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json",
         "-f", "null", "-"],
        capture_output=True, text=True,
    )
    if proceso.returncode != 0:
        raise RuntimeError(proceso.stderr[-800:])
    inicio = proceso.stderr.rfind("{")
    datos, _ = json.JSONDecoder().raw_decode(proceso.stderr[inicio:])
    return {
        "input_i": datos["input_i"],
        "input_tp": datos["input_tp"],
        "input_lra": datos["input_lra"],
        "input_thresh": datos["input_thresh"],
        "target_offset": datos["target_offset"],
    }


def cadena_filtros(tipo: str, medidas: dict | None = None) -> str:
    recorte = (
        "highpass=f=70,"
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
        "areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
        "areverse,"
        "adelay=250|250,"
        "apad=pad_dur=0.25,"
    )
    if tipo == "llamada":
        recorte = "highpass=f=320,lowpass=f=3400,acompressor=threshold=-18dB:ratio=3:attack=5:release=80," + recorte
    if medidas is None:
        return recorte
    return recorte + (
        "loudnorm=I=-18:TP=-1.5:LRA=11:"
        f"measured_I={medidas['input_i']}:measured_TP={medidas['input_tp']}:"
        f"measured_LRA={medidas['input_lra']}:measured_thresh={medidas['input_thresh']}:"
        f"offset={medidas['target_offset']}:linear=true"
    )


def procesar(origen: Path, destino: Path, tipo: str) -> dict:
    medidas = medir_loudnorm(origen, cadena_filtros(tipo))
    proceso = subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(origen),
         "-af", cadena_filtros(tipo, medidas),
         "-ar", "44100", "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "128k",
         str(destino)],
        capture_output=True, text=True,
    )
    if proceso.returncode != 0:
        raise RuntimeError(proceso.stderr[-800:])
    return {
        "duracion_s": ffprobe_duracion(destino),
        "lufs_entrada": float(medidas["input_i"]),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Prepara las grabaciones humanas.")
    parser.add_argument("--dest", choices=["procesadas", "demo"], default="procesadas")
    parser.add_argument("--solo", nargs="*", default=None, help="Nombres lógicos a procesar")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    esperado = esperados()
    BRUTO.mkdir(parents=True, exist_ok=True)
    destino_base = DEMO if args.dest == "demo" else PROCESADAS
    destino_base.mkdir(parents=True, exist_ok=True)

    disponibles: dict[str, Path] = {}
    for ruta in sorted(BRUTO.iterdir()):
        if ruta.is_file() and ruta.suffix.lower() in EXTENSIONES:
            nombre = normalizar_nombre(ruta)
            if nombre in disponibles:
                print(f"[aviso] nombre duplicado: {ruta.name} y {disponibles[nombre].name}")
                continue
            disponibles[nombre] = ruta

    solicitados = set(args.solo) if args.solo else set(esperado)
    pendientes = sorted(n for n in solicitados if n not in disponibles)
    desconocidos = sorted(n for n in disponibles if n not in esperado and (not args.solo or n in solicitados))

    if args.dry_run:
        print(f"Bruto: {BRUTO}")
        print(f"Destino: {destino_base}")
        print(f"Listos para procesar: {len(solicitados & set(disponibles))}")
        for nombre in sorted(solicitados & set(disponibles)):
            print(f"  · {disponibles[nombre].name} -> {nombre}.mp3 ({tipo_de(nombre)})")
        if pendientes:
            print(f"Faltan {len(pendientes)}: {', '.join(pendientes)}")
        if desconocidos:
            print(f"Sin correspondencia: {', '.join(desconocidos)}")
        return 0

    informe: dict = {
        "generado": datetime.now().isoformat(timespec="seconds"),
        "destino": str(destino_base),
        "procesados": {},
        "faltan": pendientes,
        "desconocidos": desconocidos,
        "avisos": [],
    }

    for nombre in sorted(solicitados & set(disponibles)):
        origen = disponibles[nombre]
        tipo = tipo_de(nombre)
        destino = destino_base / f"{nombre}.mp3"
        if args.dest == "demo" and destino.exists() and not (PROVISIONAL / destino.name).exists():
            PROVISIONAL.mkdir(parents=True, exist_ok=True)
            shutil.copy2(destino, PROVISIONAL / destino.name)
        try:
            datos = procesar(origen, destino, tipo)
        except Exception as error:  # noqa: BLE001
            informe["avisos"].append(f"{nombre}: fallo de procesado ({error})")
            print(f"[error] {nombre}: {error}")
            continue
        minimo, maximo = RANGOS.get(tipo, (1.0, 10.0))
        duracion = datos["duracion_s"]
        estado = "ok"
        if duracion < minimo or duracion > maximo:
            estado = "revisar"
            informe["avisos"].append(
                f"{nombre}: {duracion} s fuera de {minimo}–{maximo} s para «{tipo}»"
            )
        informe["procesados"][nombre] = {
            "origen": origen.name,
            "destino": str(destino.relative_to(ROOT)),
            "duracion_s": duracion,
            "lufs_entrada": datos["lufs_entrada"],
            "estado": estado,
        }
        print(f"✓ {nombre}: {duracion:.2f} s ({estado})")

    if args.dest == "demo" and informe["procesados"]:
        ruta_manifiesto = DEMO / "manifest_humano.json"
        actual = {}
        if ruta_manifiesto.exists():
            try:
                actual = json.loads(ruta_manifiesto.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                actual = {}
        actual.setdefault("archivos", {})
        for nombre, datos in informe["procesados"].items():
            actual["archivos"][nombre] = {
                "origen": datos["origen"],
                "duracion_s": datos["duracion_s"],
                "preparado": informe["generado"],
            }
        actual["generado_con"] = "grabaciones humanas"
        actual["actualizado"] = informe["generado"]
        ruta_manifiesto.write_text(
            json.dumps(actual, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    (ROOT / "grabaciones").mkdir(exist_ok=True)
    (ROOT / "grabaciones" / "informe.json").write_text(
        json.dumps(informe, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    escribir_markdown(informe)

    if pendientes:
        print(f"\nFaltan {len(pendientes)} grabaciones: {', '.join(pendientes)}")
    if desconocidos:
        print(f"Sin correspondencia en estimulos.json: {', '.join(desconocidos)}")
    print(f"Informe: grabaciones/informe.json")
    return 0 if not informe["avisos"] else 1


def escribir_markdown(informe: dict) -> None:
    lineas = [
        "# Informe de preparación de voces\n",
        f"Generado: {informe['generado']}  ·  Destino: `{informe['destino']}`\n",
        "| Archivo | Duración | LUFS entrada | Estado |",
        "|---|---:|---:|---|",
    ]
    for nombre, datos in sorted(informe["procesados"].items()):
        lineas.append(
            f"| `{nombre}.mp3` | {datos['duracion_s']:.2f} s | "
            f"{datos['lufs_entrada']:.1f} | {datos['estado']} |"
        )
    if informe["faltan"]:
        lineas.append(f"\n**Faltan {len(informe['faltan'])}:** {', '.join(informe['faltan'])}")
    if informe["desconocidos"]:
        lineas.append(f"\n**Sin correspondencia:** {', '.join(informe['desconocidos'])}")
    if informe["avisos"]:
        lineas.append("\n## Avisos\n")
        for aviso in informe["avisos"]:
            lineas.append(f"- {aviso}")
    (ROOT / "grabaciones" / "INFORME.md").write_text("\n".join(lineas) + "\n", encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
