#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
command -v javac >/dev/null || { echo 'Install JDK 17 or newer first.'; exit 1; }
command -v python3 >/dev/null || { echo 'Install Python 3 first.'; exit 1; }
mkdir -p java_learning_backend/out
javac -d java_learning_backend/out java_learning_backend/src/*.java
(cd java_learning_backend && java -cp out ApiServer) & BACKEND_PID=$!
python3 -m http.server 5500 --directory Frontend & FRONTEND_PID=$!
trap 'kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true' EXIT INT TERM
sleep 2
if command -v open >/dev/null; then open http://localhost:5500; elif command -v xdg-open >/dev/null; then xdg-open http://localhost:5500; fi
echo 'Frontend: http://localhost:5500'
echo 'Backend:  http://localhost:8080'
wait
