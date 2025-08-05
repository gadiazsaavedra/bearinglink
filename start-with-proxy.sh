#!/bin/bash

# Matar cualquier proceso que esté usando los puertos 5001, 5002 y 5004
echo "Limpiando puertos..."
lsof -ti:5001 | xargs kill -9 2>/dev/null || true
lsof -ti:5002 | xargs kill -9 2>/dev/null || true
lsof -ti:5004 | xargs kill -9 2>/dev/null || true

# Iniciar el proxy Python en segundo plano
echo "Iniciando el proxy Python..."
cd backend
python src/scripts/centralApiProxy.py &
PROXY_PID=$!
echo "Proxy Python iniciado con PID: $PROXY_PID"

# Esperar un momento para que el proxy se inicie
sleep 2

# Iniciar el servidor backend
echo "Iniciando el servidor backend..."
npm run dev

# Cuando el servidor backend se detenga, también detener el proxy
echo "Deteniendo el proxy Python..."
kill $PROXY_PID 2>/dev/null || true