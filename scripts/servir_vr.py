#!/usr/bin/env python3
"""Sirve la demo por HTTPS en la red local para probarla con un visor.

WebXR exige un contexto seguro. `localhost` ya lo es, pero un visor que entra
por la IP del Mac necesita HTTPS. Este script genera un certificado autofirmado
y arranca el servidor.

Uso:
    python3 scripts/servir_vr.py
    python3 scripts/servir_vr.py --port 8443

En el visor:
    https://<IP-del-Mac>:8443/

El navegador avisará de que el certificado no es de confianza. Hay que aceptar
la excepción una vez. Si el visor rechaza WebXR por el certificado, usa un túnel
con certificado válido (por ejemplo Cloudflare Tunnel) o instala el certificado
en el visor.
"""
from __future__ import annotations

import argparse
import http.server
import socket
import ssl
import subprocess
from functools import partial
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CERT_DIR = ROOT / ".cert"


def ip_local() -> str:
    """IP del Mac en la red local, sin enviar tráfico real."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("192.168.1.1", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def crear_certificado(ip: str) -> tuple[Path, Path]:
    CERT_DIR.mkdir(exist_ok=True)
    clave = CERT_DIR / "vr-key.pem"
    cert = CERT_DIR / "vr-cert.pem"
    if clave.exists() and cert.exists():
        return cert, clave
    subprocess.run(
        [
            "openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes",
            "-keyout", str(clave), "-out", str(cert), "-days", "365",
            "-subj", "/CN=cafeteria-wm.local",
            "-addext", f"subjectAltName=DNS:localhost,IP:127.0.0.1,IP:{ip}",
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(f"Certificado creado en {CERT_DIR}")
    return cert, clave


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, formato: str, *args) -> None:  # silencio selectivo
        if "404" in (formato % args):
            super().log_message(formato, *args)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8443)
    args = parser.parse_args()

    ip = ip_local()
    cert, clave = crear_certificado(ip)
    contexto = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    contexto.load_cert_chain(certfile=cert, keyfile=clave)

    servidor = http.server.ThreadingHTTPServer(
        ("0.0.0.0", args.port), partial(Handler, directory=str(ROOT))
    )
    servidor.socket = contexto.wrap_socket(servidor.socket, server_side=True)

    print("Demo servida por HTTPS:")
    print(f"  Mac:    https://localhost:{args.port}/")
    print(f"  Visor:  https://{ip}:{args.port}/")
    print("Acepta el aviso del certificado autofirmado. Ctrl+C para parar.")
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")


if __name__ == "__main__":
    main()
