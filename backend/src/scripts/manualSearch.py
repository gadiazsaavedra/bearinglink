#!/usr/bin/env python3
import requests
import sys
import os
from bs4 import BeautifulSoup

# Configuración
USERNAME = 'gadiazsaavedra'
PASSWORD = 'padel2025'
BASE_URL = 'http://cebrian.consultacostos.com.ar'

# Crear una sesión para mantener las cookies
session = requests.Session()

def save_html(filename, content):
    """Guardar contenido HTML en un archivo"""
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"HTML guardado en {filename}")

def login():
    """Iniciar sesión en el sistema central"""
    try:
        print("1. Obteniendo página de login...")
        login_url = f"{BASE_URL}/login/"
        response = session.get(login_url)
        
        if response.status_code != 200:
            print(f"Error: {response.status_code}")
            return False
        
        save_html("login_page.html", response.text)
        
        # Extraer el token CSRF
        soup = BeautifulSoup(response.text, 'html.parser')
        csrf_input = soup.find('input', {'name': 'csrfmiddlewaretoken'})
        next_input = soup.find('input', {'name': 'next'})
        
        if not csrf_input:
            print("Error: No se encontró el token CSRF")
            return False
        
        csrf_token = csrf_input['value']
        next_value = next_input['value'] if next_input else ''
        
        print(f"CSRF Token: {csrf_token}")
        print(f"Next value: {next_value}")
        
        # Paso 2: Enviar el formulario de login
        print("\n2. Enviando formulario de login...")
        login_data = {
            'username': USERNAME,
            'password': PASSWORD,
            'csrfmiddlewaretoken': csrf_token,
            'next': next_value
        }
        
        headers = {
            'Referer': login_url
        }
        
        response = session.post(login_url, data=login_data, headers=headers)
        save_html("login_response.html", response.text)
        
        # Verificar si el login fue exitoso
        print(f"URL de respuesta: {response.url}")
        if '/login/' not in response.url:
            print("Login exitoso!")
            return True
        else:
            # Verificar si hay un mensaje de error
            soup = BeautifulSoup(response.text, 'html.parser')
            error = soup.find('p', {'class': 'errornote'})
            error_msg = error.text if error else "Credenciales inválidas"
            print(f"Login fallido: {error_msg}")
            return False
    
    except Exception as e:
        print(f"Error durante el login: {str(e)}")
        return False

def search_product(code):
    """Buscar un producto por código"""
    try:
        print(f"\n3. Accediendo a la página de consulta...")
        query_url = f"{BASE_URL}/query/"
        response = session.get(query_url)
        
        if response.status_code != 200:
            print(f"Error: {response.status_code}")
            return
        
        save_html("query_page.html", response.text)
        
        # Extraer el token CSRF
        soup = BeautifulSoup(response.text, 'html.parser')
        csrf_input = soup.find('input', {'name': 'csrfmiddlewaretoken'})
        
        if not csrf_input:
            print("Error: No se encontró el token CSRF en la página de consulta")
            return
        
        csrf_token = csrf_input['value']
        print(f"CSRF Token: {csrf_token}")
        
        # Buscar el formulario de búsqueda
        form = soup.find('form', {'class': 'form-inline'})
        if not form:
            print("Error: No se encontró el formulario de búsqueda")
            return
        
        # Identificar el campo de búsqueda
        search_field = form.find('input', {'type': 'search'})
        if not search_field:
            print("Error: No se encontró el campo de búsqueda")
            return
        
        field_name = search_field.get('name', 'search_term')
        print(f"Campo de búsqueda: {field_name}")
        
        print(f"\n4. Realizando búsqueda con código: {code}")
        search_data = {
            field_name: code,
            'csrfmiddlewaretoken': csrf_token
        }
        
        headers = {
            'Referer': query_url
        }
        
        response = session.post(query_url, data=search_data, headers=headers)
        save_html(f"search_response_{code}.html", response.text)
        
        if response.status_code != 200:
            print(f"Error: {response.status_code}")
            return
        
        # Analizar los resultados
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Buscar la tabla de productos
        table = soup.find('table', id='products')
        if not table:
            print("No se encontró la tabla de productos")
            return
        
        # Buscar filas en el cuerpo de la tabla
        tbody = table.find('tbody')
        if not tbody:
            print("No se encontró cuerpo de tabla")
            return
        
        rows = tbody.find_all('tr')
        print(f"Se encontraron {len(rows)} filas en la tabla")
        
        if not rows:
            print("No hay resultados para este código")
            return
        
        # Extraer los encabezados
        headers = []
        thead = table.find('thead')
        if thead:
            header_row = thead.find('tr')
            if header_row:
                headers = [th.text.strip() for th in header_row.find_all('th')]
                print(f"Encabezados: {headers}")
        
        # Extraer los resultados
        results = []
        for i, row in enumerate(rows):
            cells = row.find_all('td')
            if cells:
                values = [cell.text.strip() for cell in cells]
                print(f"Fila {i+1}: {values}")
                
                if len(cells) >= 6:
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
        
        print(f"\nTotal de resultados: {len(results)}")
        for i, result in enumerate(results):
            print(f"{i+1}. {result['codigo']} - {result['descripcion']} - Precio: {result['precio']} - Stock: {result['stock']}")
    
    except Exception as e:
        print(f"Error durante la búsqueda: {str(e)}")

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Uso: python manualSearch.py <código>")
        sys.exit(1)
    
    code = sys.argv[1]
    print(f"Buscando producto con código: {code}")
    
    if login():
        search_product(code)
    else:
        print("No se pudo iniciar sesión")