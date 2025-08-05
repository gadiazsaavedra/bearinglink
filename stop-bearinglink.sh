#!/bin/bash

# BearingLink - Script para Detener Todos los Componentes

echo "🛑 Deteniendo BearingLink..."
echo "=================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para verificar si un puerto está en uso
check_port() {
    local port=$1
    if lsof -i :$port > /dev/null 2>&1; then
        return 0  # Puerto en uso
    else
        return 1  # Puerto libre
    fi
}

# Detener Frontend
echo -e "${BLUE}🌐 Deteniendo frontend...${NC}"
if check_port 3001; then
    pkill -f "react-scripts start" 2>/dev/null || true
    pkill -f "PORT=3001" 2>/dev/null || true
    if [ -f "frontend/frontend.pid" ]; then
        kill $(cat frontend/frontend.pid) 2>/dev/null || true
        rm frontend/frontend.pid
    fi
    echo -e "${GREEN}   ✅ Frontend detenido${NC}"
else
    echo -e "${YELLOW}   ⚠️  Frontend no estaba ejecutándose${NC}"
fi

# Detener Backend
echo -e "${BLUE}⚙️  Deteniendo backend...${NC}"
if check_port 5002; then
    pkill -f "npm run dev" 2>/dev/null || true
    pkill -f "node src/index.js" 2>/dev/null || true
    if [ -f "backend/backend.pid" ]; then
        kill $(cat backend/backend.pid) 2>/dev/null || true
        rm backend/backend.pid
    fi
    echo -e "${GREEN}   ✅ Backend detenido${NC}"
else
    echo -e "${YELLOW}   ⚠️  Backend no estaba ejecutándose${NC}"
fi

# Detener Proxy
echo -e "${BLUE}🔗 Deteniendo proxy...${NC}"
if check_port 5004; then
    pkill -f "centralApiProxy.py" 2>/dev/null || true
    if [ -f "backend/src/scripts/proxy.pid" ]; then
        kill $(cat backend/src/scripts/proxy.pid) 2>/dev/null || true
        rm backend/src/scripts/proxy.pid
    fi
    echo -e "${GREEN}   ✅ Proxy detenido${NC}"
else
    echo -e "${YELLOW}   ⚠️  Proxy no estaba ejecutándose${NC}"
fi

# Opcionalmente detener MongoDB (comentado por defecto)
# echo -e "${BLUE}🗄️  Deteniendo MongoDB...${NC}"
# brew services stop mongodb-community
# echo -e "${GREEN}   ✅ MongoDB detenido${NC}"

# Esperar un momento para que los procesos terminen
sleep 2

# Verificar que todo esté detenido
echo -e "${BLUE}🔍 Verificando que todos los componentes estén detenidos...${NC}"

all_stopped=true

if check_port 3001; then
    echo -e "${RED}   ❌ Frontend aún ejecutándose en puerto 3001${NC}"
    all_stopped=false
fi

if check_port 5002; then
    echo -e "${RED}   ❌ Backend aún ejecutándose en puerto 5002${NC}"
    all_stopped=false
fi

if check_port 5004; then
    echo -e "${RED}   ❌ Proxy aún ejecutándose en puerto 5004${NC}"
    all_stopped=false
fi

if [ "$all_stopped" = true ]; then
    echo -e "${GREEN}🎉 ¡Todos los componentes de BearingLink han sido detenidos exitosamente!${NC}"
    echo ""
    echo -e "${BLUE}💡 Para iniciar BearingLink nuevamente, ejecuta:${NC}"
    echo -e "   ${YELLOW}./deploy-bearinglink.sh${NC}"
else
    echo -e "${YELLOW}⚠️  Algunos procesos pueden seguir ejecutándose${NC}"
    echo -e "${BLUE}💡 Si persisten problemas, reinicia tu computadora${NC}"
fi

echo ""