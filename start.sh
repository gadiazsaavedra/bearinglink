#!/bin/bash

# Colores para mejor legibilidad
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Iniciando BearingLink...${NC}"

# Detener procesos existentes
echo -e "${BLUE}Deteniendo procesos existentes...${NC}"
lsof -ti:5002,5004,3000 | xargs kill -9 2>/dev/null || true

# Directorio base
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
PROXY_DIR="$BASE_DIR/backend/src/scripts"
BACKEND_DIR="$BASE_DIR/backend"
FRONTEND_DIR="$BASE_DIR/frontend"

# Iniciar el proxy Python en segundo plano
echo -e "${YELLOW}Iniciando Proxy Python...${NC}"
cd "$PROXY_DIR" && python centralApiProxy.py > /tmp/bearinglink_proxy.log 2>&1 &
PROXY_PID=$!
echo -e "${GREEN}Proxy Python iniciado (PID: $PROXY_PID)${NC}"

# Esperar un momento para que el proxy se inicie
sleep 2

# Iniciar el backend en segundo plano
echo -e "${YELLOW}Iniciando Backend...${NC}"
cd "$BACKEND_DIR" && npm run dev > /tmp/bearinglink_backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}Backend iniciado (PID: $BACKEND_PID)${NC}"

# Esperar un momento para que el backend se inicie
sleep 3

# Iniciar el frontend
echo -e "${YELLOW}Iniciando Frontend...${NC}"
cd "$FRONTEND_DIR" && npm start

# Nota: El frontend se ejecuta en primer plano para mantener el script activo
# Cuando el usuario presiona Ctrl+C, se ejecuta la siguiente función

function cleanup {
  echo -e "${BLUE}Deteniendo todos los servicios...${NC}"
  kill $PROXY_PID $BACKEND_PID 2>/dev/null
  echo -e "${GREEN}BearingLink detenido correctamente${NC}"
  exit 0
}

# Capturar señal de interrupción (Ctrl+C)
trap cleanup INT

# Mantener el script en ejecución
wait