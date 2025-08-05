# BearingLink - Sistema de Gestión de Stock de Rodamientos

BearingLink es un sistema integral para la gestión y control de stock de rodamientos, diseñado para optimizar la operación de inventario en un nuevo local, con capacidad de integración con el sistema de la casa central.

## Características Principales

- **Gestión Integral de Stock**: Control completo del inventario de rodamientos
- **Aplicación Móvil**: Lectura de códigos de barras para registrar salidas de stock
- **Integración con Casa Central**: Consulta de disponibilidad en casa central
- **Importación de Datos**: Carga inicial desde archivos Excel o texto
- **Multiplataforma**: Acceso desde PC y dispositivos móviles

## Estructura del Proyecto

El proyecto está dividido en tres componentes principales:

1. **Backend**: API RESTful con Node.js, Express y MongoDB
2. **Frontend Web**: Aplicación web con React.js
3. **Aplicación Móvil**: App para dispositivos móviles con React Native

## Requisitos Previos

- Node.js (v14 o superior)
- MongoDB
- npm o yarn
- Expo CLI (para la aplicación móvil)

## Instalación y Configuración

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Editar el archivo .env con la configuración adecuada
npm run dev
```

### Frontend Web

```bash
cd frontend
npm install
npm start
```

### Aplicación Móvil

```bash
cd mobile
npm install
# Editar la URL de la API en src/context/AuthContext.js
npm start
```

## Uso del Sistema

### Aplicación Web

1. Acceder a través del navegador web
2. Iniciar sesión con credenciales de administrador
3. Gestionar el inventario, importar datos y consultar stock

### Aplicación Móvil

1. Instalar la aplicación en el dispositivo móvil
2. Iniciar sesión con credenciales de usuario
3. Utilizar el escáner para leer códigos de barras y registrar salidas de stock

## Importación de Datos

El sistema permite importar datos iniciales desde:

- Archivos Excel (.xls, .xlsx)
- Archivos de texto delimitados (CSV, TSV)

El sistema detecta automáticamente los campos del archivo y los mapea al modelo de datos, soportando diferentes nombres de columnas para facilitar la importación desde cualquier formato existente en casa central.

## Integración con Casa Central

La integración con el sistema de casa central se realiza a través de la API:
http://cebrian.consultacostos.com.ar

## Tecnologías Utilizadas

- **Backend**: Node.js, Express, MongoDB, JWT
- **Frontend Web**: React.js, Material-UI
- **Aplicación Móvil**: React Native, Expo
- **Herramientas**: Axios, Mongoose, React Router

## Licencia

Este proyecto es propiedad privada y su uso está restringido a los propósitos específicos para los que fue desarrollado.