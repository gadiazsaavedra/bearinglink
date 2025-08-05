#!/bin/bash

# BearingLink - Script de Despliegue Completo
# Este script inicia todos los componentes necesarios para BearingLink

echo "🚀 Iniciando BearingLink..."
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

# Función para detener procesos existentes
stop_existing_processes() {
    echo -e "${YELLOW}🛑 Deteniendo procesos existentes...${NC}"
    
    # Detener frontend
    if check_port 3001; then
        echo "   - Deteniendo frontend (puerto 3001)"
        pkill -f "react-scripts start" 2>/dev/null || true
        pkill -f "PORT=3001" 2>/dev/null || true
    fi
    
    # Detener backend
    if check_port 5002; then
        echo "   - Deteniendo backend (puerto 5002)"
        pkill -f "npm run dev" 2>/dev/null || true
        pkill -f "node src/index.js" 2>/dev/null || true
    fi
    
    # Detener proxy
    if check_port 5004; then
        echo "   - Deteniendo proxy (puerto 5004)"
        pkill -f "centralApiProxy.py" 2>/dev/null || true
    fi
    
    sleep 3
    echo -e "${GREEN}   ✅ Procesos detenidos${NC}"
}

# Función para verificar dependencias
check_dependencies() {
    echo -e "${BLUE}🔍 Verificando dependencias...${NC}"
    
    # Verificar Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}   ❌ Node.js no está instalado${NC}"
        exit 1
    fi
    echo "   ✅ Node.js: $(node --version)"
    
    # Verificar npm
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}   ❌ npm no está instalado${NC}"
        exit 1
    fi
    echo "   ✅ npm: $(npm --version)"
    
    # Verificar Python
    if ! command -v python3 &> /dev/null; then
        echo -e "${RED}   ❌ Python3 no está instalado${NC}"
        exit 1
    fi
    echo "   ✅ Python3: $(python3 --version)"
    
    # Verificar MongoDB
    if ! brew services list | grep mongodb-community | grep started > /dev/null; then
        echo -e "${YELLOW}   ⚠️  Iniciando MongoDB...${NC}"
        brew services start mongodb-community
        sleep 3
    fi
    echo "   ✅ MongoDB: Ejecutándose"
}

# Función para instalar dependencias si es necesario
install_dependencies() {
    echo -e "${BLUE}📦 Verificando dependencias del proyecto...${NC}"
    
    # Backend dependencies
    if [ ! -d "backend/node_modules" ]; then
        echo "   - Instalando dependencias del backend..."
        cd backend && npm install && cd ..
    fi
    
    # Frontend dependencies
    if [ ! -d "frontend/node_modules" ]; then
        echo "   - Instalando dependencias del frontend..."
        cd frontend && npm install && cd ..
    fi
    
    echo -e "${GREEN}   ✅ Dependencias verificadas${NC}"
}

# Función para iniciar MongoDB
start_mongodb() {
    echo -e "${BLUE}🗄️  Iniciando MongoDB...${NC}"
    
    if ! brew services list | grep mongodb-community | grep started > /dev/null; then
        brew services start mongodb-community
        sleep 5
        echo -e "${GREEN}   ✅ MongoDB iniciado${NC}"
    else
        echo -e "${GREEN}   ✅ MongoDB ya está ejecutándose${NC}"
    fi
}

# Función para iniciar el proxy
start_proxy() {
    echo -e "${BLUE}🔗 Iniciando proxy de integración...${NC}"
    
    cd backend/src/scripts
    nohup python3 centralApiProxy.py > proxy.log 2>&1 &
    PROXY_PID=$!
    echo $PROXY_PID > proxy.pid
    cd ../../..
    
    # Esperar a que el proxy se inicie
    sleep 3
    
    if check_port 5004; then
        echo -e "${GREEN}   ✅ Proxy iniciado en puerto 5004 (PID: $PROXY_PID)${NC}"
    else
        echo -e "${RED}   ❌ Error al iniciar el proxy${NC}"
        exit 1
    fi
}

# Función para iniciar el backend
start_backend() {
    echo -e "${BLUE}⚙️  Iniciando backend...${NC}"
    
    cd backend
    nohup npm run dev > backend.log 2>&1 &
    BACKEND_PID=$!
    echo $BACKEND_PID > backend.pid
    cd ..
    
    # Esperar a que el backend se inicie
    sleep 5
    
    if check_port 5002; then
        echo -e "${GREEN}   ✅ Backend iniciado en puerto 5002 (PID: $BACKEND_PID)${NC}"
    else
        echo -e "${RED}   ❌ Error al iniciar el backend${NC}"
        exit 1
    fi
}

# Función para iniciar el frontend
start_frontend() {
    echo -e "${BLUE}🌐 Iniciando frontend...${NC}"
    
    cd frontend
    nohup env HOST=0.0.0.0 PORT=3001 npm start > frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo $FRONTEND_PID > frontend.pid
    cd ..
    
    # Esperar a que el frontend se inicie
    sleep 10
    
    if check_port 3001; then
        echo -e "${GREEN}   ✅ Frontend iniciado en puerto 3001 (PID: $FRONTEND_PID)${NC}"
    else
        echo -e "${RED}   ❌ Error al iniciar el frontend${NC}"
        exit 1
    fi
}

# Función para verificar el estado final
verify_deployment() {
    echo -e "${BLUE}🔍 Verificando despliegue...${NC}"
    
    local all_ok=true
    
    # Verificar MongoDB
    if check_port 27017; then
        echo -e "${GREEN}   ✅ MongoDB (puerto 27017)${NC}"
    else
        echo -e "${RED}   ❌ MongoDB no responde${NC}"
        all_ok=false
    fi
    
    # Verificar Proxy
    if check_port 5004; then
        echo -e "${GREEN}   ✅ Proxy (puerto 5004)${NC}"
    else
        echo -e "${RED}   ❌ Proxy no responde${NC}"
        all_ok=false
    fi
    
    # Verificar Backend
    if check_port 5002; then
        echo -e "${GREEN}   ✅ Backend (puerto 5002)${NC}"
    else
        echo -e "${RED}   ❌ Backend no responde${NC}"
        all_ok=false
    fi
    
    # Verificar Frontend
    if check_port 3001; then
        echo -e "${GREEN}   ✅ Frontend (puerto 3001)${NC}"
    else
        echo -e "${RED}   ❌ Frontend no responde${NC}"
        all_ok=false
    fi
    
    if [ "$all_ok" = true ]; then
        echo -e "${GREEN}🎉 ¡BearingLink desplegado exitosamente!${NC}"
        echo ""
        echo -e "${BLUE}📱 Accesos disponibles:${NC}"
        echo -e "   🖥️  PC Local:     ${YELLOW}http://localhost:3001${NC}"
        echo -e "   📱 Celular/Tablet: ${YELLOW}http://192.168.31.106:3001${NC}"
        echo -e "   🌐 Red Local:     ${YELLOW}http://$(ipconfig getifaddr en0):3001${NC}"
        echo ""
        echo -e "${BLUE}🛠️  Para detener BearingLink, ejecuta:${NC}"
        echo -e "   ${YELLOW}./stop-bearinglink.sh${NC}"
        echo ""
        
        # Abrir navegador automáticamente
        echo -e "${BLUE}🌐 Abriendo navegador...${NC}"
        sleep 2
        open http://localhost:3001
        echo -e "${GREEN}   ✅ Navegador abierto${NC}"
        echo ""
    else
        echo -e "${RED}❌ Algunos componentes fallaron al iniciar${NC}"
        echo -e "${YELLOW}💡 Revisa los logs en:${NC}"
        echo "   - backend/backend.log"
        echo "   - frontend/frontend.log"
        echo "   - backend/src/scripts/proxy.log"
        exit 1
    fi
}

# Función principal
main() {
    # Verificar que estamos en el directorio correcto
    if [ ! -f "README.md" ] || [ ! -d "backend" ] || [ ! -d "frontend" ]; then
        echo -e "${RED}❌ Error: Ejecuta este script desde el directorio raíz de BearingLink${NC}"
        exit 1
    fi
    
    # Ejecutar pasos del despliegue
    stop_existing_processes
    check_dependencies
    install_dependencies
    start_mongodb
    start_proxy
    start_backend
    start_frontend
    verify_deployment
}

# Ejecutar función principal
main

# Mantener el script ejecutándose para mostrar logs en tiempo real
echo -e "${BLUE}📊 Mostrando logs en tiempo real (Ctrl+C para salir):${NC}"
echo "=================================="

# Función para limpiar al salir
cleanup() {
    echo -e "\n${YELLOW}🛑 Señal de interrupción recibida${NC}"
    echo -e "${BLUE}💡 BearingLink sigue ejecutándose en segundo plano${NC}"
    echo -e "${BLUE}🛠️  Para detenerlo completamente, ejecuta: ./stop-bearinglink.sh${NC}"
    exit 0
}

# Capturar Ctrl+C
trap cleanup SIGINT

# Mostrar logs combinados
tail -f backend/backend.log frontend/frontend.log backend/src/scripts/proxy.log 2>/dev/null || sleep infinity