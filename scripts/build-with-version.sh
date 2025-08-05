#!/bin/bash

# Script para hacer build con incremento automático de versión

echo "🚀 Iniciando build de BearingLink..."
echo "=================================="

# Colores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Función para incrementar versión
increment_version() {
    local version_type=${1:-patch}
    local release_notes=${2:-"Build automático"}
    
    echo -e "${BLUE}📈 Incrementando versión (${version_type})...${NC}"
    node scripts/increment-version.js "$version_type" "$release_notes"
}

# Función para mostrar versión actual
show_current_version() {
    if [ -f "version.json" ]; then
        local version=$(node -p "JSON.parse(require('fs').readFileSync('version.json', 'utf8')).version")
        local date=$(node -p "JSON.parse(require('fs').readFileSync('version.json', 'utf8')).buildDate")
        local build=$(node -p "JSON.parse(require('fs').readFileSync('version.json', 'utf8')).buildNumber")
        echo -e "${GREEN}📦 Versión actual: v${version} (${date}) Build #${build}${NC}"
    fi
}

# Función para hacer build del frontend
build_frontend() {
    echo -e "${BLUE}🌐 Construyendo frontend...${NC}"
    cd frontend
    npm run build
    cd ..
    echo -e "${GREEN}   ✅ Frontend construido${NC}"
}

# Función para preparar distribución
prepare_distribution() {
    echo -e "${BLUE}📦 Preparando distribución...${NC}"
    
    # Crear directorio de distribución
    mkdir -p dist
    
    # Copiar archivos necesarios
    cp -r backend dist/
    cp -r frontend/build dist/frontend
    cp version.json dist/
    cp deploy-bearinglink.sh dist/
    cp stop-bearinglink.sh dist/
    cp README.md dist/
    cp INSTRUCCIONES_DESPLIEGUE.md dist/
    
    # Limpiar archivos innecesarios
    rm -rf dist/backend/node_modules
    rm -rf dist/backend/*.log
    rm -rf dist/backend/src/scripts/*.log
    
    echo -e "${GREEN}   ✅ Distribución preparada en ./dist/${NC}"
}

# Función principal
main() {
    # Verificar argumentos
    local version_type=${1:-patch}
    local release_notes=${2:-"Build automático $(date '+%Y-%m-%d %H:%M')"}
    
    # Mostrar versión actual
    show_current_version
    
    # Incrementar versión
    increment_version "$version_type" "$release_notes"
    
    # Mostrar nueva versión
    echo ""
    show_current_version
    echo ""
    
    # Hacer build del frontend
    build_frontend
    
    # Preparar distribución
    prepare_distribution
    
    # Mostrar información final
    local new_version=$(node -p "JSON.parse(require('fs').readFileSync('version.json', 'utf8')).version")
    echo ""
    echo -e "${GREEN}🎉 Build completado exitosamente!${NC}"
    echo -e "${YELLOW}📦 Versión: v${new_version}${NC}"
    echo -e "${YELLOW}📁 Distribución: ./dist/${NC}"
    echo ""
    echo -e "${BLUE}💡 Para desplegar:${NC}"
    echo -e "   cd dist && ./deploy-bearinglink.sh"
}

# Mostrar ayuda
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo "Uso: $0 [tipo_version] [notas_release]"
    echo ""
    echo "Tipos de versión:"
    echo "  patch  - Incrementa 1.0.0 → 1.0.1 (por defecto)"
    echo "  minor  - Incrementa 1.0.0 → 1.1.0"
    echo "  major  - Incrementa 1.0.0 → 2.0.0"
    echo ""
    echo "Ejemplos:"
    echo "  $0                                    # Build patch automático"
    echo "  $0 minor \"Nueva funcionalidad\"        # Build minor con notas"
    echo "  $0 major \"Versión 2.0 con cambios\"   # Build major con notas"
    exit 0
fi

# Ejecutar función principal
main "$@"