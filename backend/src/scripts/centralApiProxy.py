#!/usr/bin/env python3
import requests
import json
import sys
from bs4 import BeautifulSoup
from flask import Flask, request, jsonify

app = Flask(__name__)

# Configuración
BASE_URL = 'http://cebrian.consultacostos.com.ar'

# Credenciales por defecto (solo para compatibilidad)
DEFAULT_USERNAME = 'gadiazsaavedra'
DEFAULT_PASSWORD = 'padel2025'

# Crear una sesión para mantener las cookies
session = requests.Session()

def login(username=None, password=None):
    """Iniciar sesión en el sistema central"""
    try:
        # Usar credenciales proporcionadas o las predeterminadas
        username = username or DEFAULT_USERNAME
        password = password or DEFAULT_PASSWORD
        
        # Paso 1: Obtener la página de login para extraer el token CSRF
        login_url = f"{BASE_URL}/login/"
        response = session.get(login_url)
        
        if response.status_code != 200:
            return False, f"Error al obtener la página de login: {response.status_code}"
        
        # Extraer el token CSRF
        soup = BeautifulSoup(response.text, 'html.parser')
        csrf_input = soup.find('input', {'name': 'csrfmiddlewaretoken'})
        next_input = soup.find('input', {'name': 'next'})
        
        if not csrf_input:
            return False, "No se pudo encontrar el token CSRF"
        
        csrf_token = csrf_input['value']
        next_value = next_input['value'] if next_input else ''
        
        # Paso 2: Enviar el formulario de login
        login_data = {
            'username': username,
            'password': password,
            'csrfmiddlewaretoken': csrf_token,
            'next': next_value
        }
        
        headers = {
            'Referer': login_url
        }
        
        response = session.post(login_url, data=login_data, headers=headers)
        
        # Verificar si el login fue exitoso
        if '/login/' not in response.url:
            return True, "Login exitoso"
        else:
            # Verificar si hay un mensaje de error
            soup = BeautifulSoup(response.text, 'html.parser')
            error = soup.find('p', {'class': 'errornote'})
            error_msg = error.text if error else "Credenciales inválidas"
            return False, f"Login fallido: {error_msg}"
    
    except Exception as e:
        return False, f"Error durante el login: {str(e)}"

def search_product(code):
    """Buscar un producto por código"""
    try:
        # Acceder a la página de consulta
        query_url = f"{BASE_URL}/query/"
        response = session.get(query_url)
        
        if response.status_code != 200:
            return [], f"Error al acceder a la página de consulta: {response.status_code}"
        
        # Extraer el token CSRF
        soup = BeautifulSoup(response.text, 'html.parser')
        csrf_input = soup.find('input', {'name': 'csrfmiddlewaretoken'})
        
        if not csrf_input:
            return [], "No se pudo encontrar el token CSRF en la página de consulta"
        
        csrf_token = csrf_input['value']
        
        # Manejar diferentes formatos de código
        # Si el código comienza con ceros, probar con y sin los ceros
        search_codes = [code]
        if code.startswith('0'):
            # Agregar versión sin ceros iniciales
            search_codes.append(code.lstrip('0'))
        else:
            # Agregar versión con ceros iniciales (hasta 5 ceros)
            for i in range(1, 6):
                search_codes.append('0' * i + code)
        
        print(f"Probando con los siguientes códigos: {search_codes}")
        
        all_results = []
        
        # Realizar la búsqueda con cada formato de código
        for search_code in search_codes:
            try:
                # Realizar la búsqueda
                search_data = {
                    'number': search_code,  # El campo se llama 'number', no 'search_term'
                    'csrfmiddlewaretoken': csrf_token
                }
                
                headers = {
                    'Referer': query_url
                }
                
                response = session.post(query_url, data=search_data, headers=headers)
                
                if response.status_code != 200:
                    print(f"Error al buscar con código {search_code}: {response.status_code}")
                    continue
                
                # Analizar los resultados
                soup = BeautifulSoup(response.text, 'html.parser')
                
                # Buscar la tabla de productos específicamente por ID
                table = soup.find('table', id='products')
                
                if not table:
                    print(f"No se encontró tabla de productos para código {search_code}")
                    continue
                
                # Buscar filas en el cuerpo de la tabla
                tbody = table.find('tbody')
                if not tbody:
                    print(f"No se encontró cuerpo de tabla para código {search_code}")
                    continue
                
                rows = tbody.find_all('tr')
                if not rows:
                    print(f"No se encontraron filas en la tabla para código {search_code}")
                    continue
                
                results = []
                
                for row in rows:
                    cells = row.find_all('td')
                    if cells and len(cells) >= 6:
                        # Extraer los datos según la estructura de la tabla
                        prefijo = cells[0].text.strip()
                        numero = cells[1].text.strip()
                        sufijo = cells[2].text.strip()
                        marca = cells[3].text.strip()
                        familia = cells[4].text.strip()
                        precio = cells[5].text.strip()
                        transito = cells[6].text.strip() if len(cells) > 6 else ''
                        
                        # Construir el código completo
                        codigo_completo = f"{prefijo}{numero}{sufijo}".strip()
                        
                        item = {
                            'codigo': codigo_completo,
                            'descripcion': f"{marca} {familia}".strip(),
                            'precio': precio,
                            'stock': transito
                        }
                        
                        results.append(item)
                
                if results:
                    print(f"Se encontraron {len(results)} resultados para código {search_code}")
                    all_results.extend(results)
                    break  # Si encontramos resultados, no seguir probando
            
            except Exception as e:
                print(f"Error al buscar con código {search_code}: {str(e)}")
                continue
        
        return all_results, None
    
    except Exception as e:
        return [], f"Error durante la búsqueda: {str(e)}"

@app.route('/api/login', methods=['POST'])
def api_login():
    """Endpoint para iniciar sesión"""
    # Obtener credenciales si se proporcionan
    data = request.get_json(silent=True) or {}
    username = data.get('username')
    password = data.get('password')
    
    success, message = login(username, password)
    return jsonify({
        'success': success,
        'message': message
    })

@app.route('/api/validate-credentials', methods=['POST'])
def validate_credentials():
    """Endpoint para validar credenciales"""
    data = request.get_json()
    if not data or 'username' not in data or 'password' not in data:
        return jsonify({
            'success': False,
            'message': 'Se requieren nombre de usuario y contraseña'
        })
    
    username = data['username']
    password = data['password']
    
    # Intentar iniciar sesión con las credenciales proporcionadas
    success, message = login(username, password)
    
    # Si el login es exitoso, devolver información básica del usuario
    if success:
        return jsonify({
            'success': True,
            'message': 'Credenciales válidas',
            'userData': {
                'username': username,
                'name': username  # No tenemos más información del usuario
            }
        })
    else:
        return jsonify({
            'success': False,
            'message': message
        })

@app.route('/api/search', methods=['GET'])
def api_search():
    """Endpoint para buscar un producto"""
    code = request.args.get('code', '')
    results, error = search_product(code)
    
    if error:
        return jsonify({
            'success': False,
            'error': error
        })
    
    return jsonify({
        'success': True,
        'results': results
    })

if __name__ == '__main__':
    # Si se ejecuta directamente, realizar una prueba
    if len(sys.argv) > 1:
        # Modo de prueba con código de producto
        success, message = login()
        print(f"Login: {message}")
        
        if success:
            code = sys.argv[1]
            results, error = search_product(code)
            
            if error:
                print(f"Error: {error}")
            else:
                print(f"Se encontraron {len(results)} resultados:")
                for i, result in enumerate(results):
                    print(f"{i+1}. {result['codigo']} - {result['descripcion']} - Stock: {result['stock']}")
    else:
        # Iniciar el servidor API
        app.run(host='0.0.0.0', port=5004)