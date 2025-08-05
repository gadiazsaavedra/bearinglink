#!/bin/bash

# Matar todos los procesos relacionados
echo "Deteniendo todos los procesos relacionados..."
lsof -ti:5001 | xargs kill -9 2>/dev/null || true
lsof -ti:5002 | xargs kill -9 2>/dev/null || true
lsof -ti:5003 | xargs kill -9 2>/dev/null || true
lsof -ti:5004 | xargs kill -9 2>/dev/null || true
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
lsof -ti:3002 | xargs kill -9 2>/dev/null || true

# Iniciar el proxy Python en segundo plano
echo "Iniciando el proxy Python..."
cd backend
python src/scripts/centralApiProxy.py &
PROXY_PID=$!
echo "Proxy Python iniciado con PID: $PROXY_PID"

# Esperar un momento para que el proxy se inicie
sleep 2

# Iniciar el servidor backend en segundo plano
echo "Iniciando el servidor backend..."
cd backend
npm run dev &
BACKEND_PID=$!
echo "Backend iniciado con PID: $BACKEND_PID"

# Esperar un momento para que el backend se inicie
sleep 5

# Iniciar el frontend
echo "Iniciando el frontend..."
cd frontend
PORT=3002 npm start

# Cuando el frontend se detenga, también detener el backend y el proxy
echo "Deteniendo todos los procesos..."
kill $BACKEND_PID 2>/dev/null || true
kill $PROXY_PID 2>/dev/null || true