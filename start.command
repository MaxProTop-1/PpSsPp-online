#!/bin/bash
cd "$(dirname "$0")"
if command -v python3 >/dev/null; then python3 server.py
elif command -v node >/dev/null; then node server.js
else echo "Нужен Python 3 или Node.js"; read -p "Нажми Enter"; fi
