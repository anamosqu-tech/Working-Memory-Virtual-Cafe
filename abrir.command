#!/bin/bash
# Abre la demo de la cafetería en el navegador con un servidor local.
# Doble clic en Finder o: ./abrir.command

cd "$(dirname "$0")" || exit 1

PORT=8080
while lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

echo "Cafetería UCM · memoria de trabajo"
echo "Servidor local: http://localhost:$PORT"
echo "Cierra esta ventana o pulsa Ctrl+C para detenerlo."
echo

python3 -m http.server "$PORT" --bind 127.0.0.1 >/tmp/cafeteria-wm-server.log 2>&1 &
SERVER_PID=$!

sleep 1
open "http://localhost:$PORT"

trap 'kill "$SERVER_PID" 2>/dev/null; exit 0' INT TERM
wait "$SERVER_PID"
