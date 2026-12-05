#!/bin/sh
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then exec python3 start.py
elif command -v python >/dev/null 2>&1; then exec python start.py
elif command -v php >/dev/null 2>&1; then echo "http://localhost:8000"; exec php -S localhost:8000
else echo "Install Python 3 (python.org) or PHP, or deploy to any static host."; fi
