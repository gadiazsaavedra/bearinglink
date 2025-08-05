#!/bin/bash

# Matar cualquier proceso que esté usando el puerto 3002
echo "Limpiando puerto 3002..."
lsof -ti:3002 | xargs kill -9 2>/dev/null || true

# Iniciar el frontend en el puerto 3002
echo "Iniciando el frontend en el puerto 3002..."
cd frontend
PORT=3002 npm start