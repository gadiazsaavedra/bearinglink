#!/bin/bash

# Colores para mejor legibilidad
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Iniciando BearingLink para acceso móvil...${NC}"

# Obtener la dirección IP local
IP_ADDRESS=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n 1)
if [ -z "$IP_ADDRESS" ]; then
  echo -e "${YELLOW}No se pudo determinar la dirección IP. Usando localhost.${NC}"
  IP_ADDRESS="localhost"
fi

echo -e "${BLUE}Dirección IP: $IP_ADDRESS${NC}"

# Detener procesos existentes
echo -e "${BLUE}Deteniendo procesos existentes...${NC}"
lsof -ti:5002,5004,3000,3002 | xargs kill -9 2>/dev/null || true

# Directorio base
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
PROXY_DIR="$BASE_DIR/backend/src/scripts"
BACKEND_DIR="$BASE_DIR/backend"
FRONTEND_DIR="$BASE_DIR/frontend"

# Actualizar la URL de la API en el frontend
echo -e "${YELLOW}Configurando API para acceso móvil...${NC}"
sed -i.bak "s|baseURL: 'http://[^']*'|baseURL: 'http://$IP_ADDRESS:5002/api'|" "$FRONTEND_DIR/src/services/api.js"

# Actualizar la URL del proxy en los servicios
sed -i.bak "s|proxyUrl: process.env.CENTRAL_PROXY_URL || 'http://[^']*'|proxyUrl: process.env.CENTRAL_PROXY_URL || 'http://$IP_ADDRESS:5004'|" "$BACKEND_DIR/src/services/centralApiService.js"
sed -i.bak "s|proxyUrl: process.env.CENTRAL_PROXY_URL || 'http://[^']*'|proxyUrl: process.env.CENTRAL_PROXY_URL || 'http://$IP_ADDRESS:5004'|" "$BACKEND_DIR/src/services/centralAuthService.js"

# Iniciar el proxy Python en segundo plano
echo -e "${YELLOW}Iniciando Proxy Python...${NC}"
cd "$PROXY_DIR" && python centralApiProxy.py > /tmp/bearinglink_proxy.log 2>&1 &
PROXY_PID=$!
echo -e "${GREEN}Proxy Python iniciado (PID: $PROXY_PID)${NC}"

# Esperar un momento para que el proxy se inicie
sleep 2

# Iniciar el backend en segundo plano
echo -e "${YELLOW}Iniciando Backend...${NC}"
cd "$BACKEND_DIR" && HOST=0.0.0.0 npm run dev > /tmp/bearinglink_backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}Backend iniciado (PID: $BACKEND_PID)${NC}"

# Esperar un momento para que el backend se inicie
sleep 3

# Iniciar el frontend
echo -e "${YELLOW}Iniciando Frontend...${NC}"
echo -e "${GREEN}Accede a BearingLink desde tu móvil en: http://$IP_ADDRESS:3002${NC}"
cd "$FRONTEND_DIR" && HOST=0.0.0.0 PORT=3002 npm start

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