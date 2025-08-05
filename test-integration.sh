#!/bin/bash

# Matar cualquier proceso que esté usando el puerto 5004
echo "Limpiando puertos..."
lsof -ti:5004 | xargs kill -9 2>/dev/null || true

# Iniciar el proxy Python en segundo plano
echo "Iniciando el proxy Python..."
cd backend
python src/scripts/centralApiProxy.py &
PROXY_PID=$!
echo "Proxy Python iniciado con PID: $PROXY_PID"

# Esperar un momento para que el proxy se inicie
sleep 2

# Probar la integración
echo "Probando la integración con casa central..."
node src/scripts/testCentralWithProxy.js

# Detener el proxy
echo "Deteniendo el proxy Python..."
kill $PROXY_PID 2>/dev/null || true