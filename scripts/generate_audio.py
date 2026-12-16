#!/usr/bin/env python3
"""Genera las grabaciones provisionales de la demo con la voz local de macOS.

- Pedidos y cambios: voz Mónica (es-ES), ritmo pausado.
- Conversación telefónica: voz Paulina (es-MX) con filtro de teléfono.

Los archivos son material provisional. Para sustituirlos por grabaciones
humanas basta con sobrescribir los .mp3 con el mismo nombre.
"""
from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "estimulos.json").read_text(encoding="utf-8"))
OUT = ROOT / "assets" / "audio"
OUT.mkdir(parents=True, exist_ok=True)


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        text=True,
    )
    return round(float(out.strip()), 3)


def make_voice(text: str, dest: Path, voice: str, rate: int, telephone: bool = False) -> float:
    with tempfile.TemporaryDirectory() as tmp:
        aiff = Path(tmp) / "voz.aiff"
        run(["say", "-v", voice, "-r", str(rate), "-o", str(aiff), "--", text])
        filt = "loudnorm=I=-18:TP=-1.5:LRA=11"
        if telephone:
            filt = "highpass=f=320,lowpass=f=3400,acompressor=threshold=-18dB:ratio=3:attack=5:release=80," + filt
        run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-i", str(aiff), "-af", filt,
            "-ar", "44100", "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "96k",
            str(dest),
        ])
    return duration(dest)


def main() -> None:
    manifest: dict[str, float] = {}
    pedidos = DATA["pedidos"] + DATA["practica"]
    for pedido in pedidos:
        pid = pedido["id"]
        ini = OUT / f"{pid}_inicial.mp3"
        cam = OUT / f"{pid}_cambio.mp3"
        manifest[f"{pid}_inicial"] = make_voice(pedido["texto_inicial"], ini, "Mónica", 172)
        manifest[f"{pid}_cambio"] = make_voice(pedido["cambio"]["texto"], cam, "Mónica", 170)
        print(f"{pid}: inicial {manifest[f'{pid}_inicial']}s · cambio {manifest[f'{pid}_cambio']}s")
    for linea in DATA["llamada"]["audio"]:
        dest = ROOT / linea["archivo"]
        manifest[linea["id"]] = make_voice(linea["texto"], dest, "Paulina", 185, telephone=True)
        print(f"{linea['id']}: {manifest[linea['id']]}s")
    (OUT / "manifest.json").write_text(
        json.dumps({"generado_con": "say + ffmpeg", "duraciones_s": manifest}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Generados {len(manifest)} audios en {OUT}")


if __name__ == "__main__":
    main()
