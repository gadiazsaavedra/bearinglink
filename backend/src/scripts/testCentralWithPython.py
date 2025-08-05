#!/usr/bin/env python3
import requests
import re
from bs4 import BeautifulSoup

# Configuración
username = 'gadiazsaavedra'
password = 'padel2025'
base_url = 'http://cebrian.consultacostos.com.ar'

# Crear una sesión para mantener las cookies
session = requests.Session()

def login():
    print("Iniciando proceso de login...")
    
    # Paso 1: Obtener la página de login para extraer el token CSRF
    login_url = f"{base_url}/login/"
    response = session.get(login_url)
    
    if response.status_code != 200:
        print(f"Error al obtener la página de login: {response.status_code}")
        return False
    
    # Extraer el token CSRF
    soup = BeautifulSoup(response.text, 'html.parser')
    csrf_input = soup.find('input', {'name': 'csrfmiddlewaretoken'})
    
    if not csrf_input:
        print("No se pudo encontrar el token CSRF")
        return False
    
    csrf_token = csrf_input['value']
    print(f"Token CSRF obtenido: {csrf_token}")
    
    # Paso 2: Enviar el formulario de login
    login_data = {
        'username': username,
        'password': password,
        'csrfmiddlewaretoken': csrf_token,
        'next': ''
    }
    
    headers = {
        'Referer': login_url
    }
    
    response = session.post(login_url, data=login_data, headers=headers)
    
    # Verificar si el login fue exitoso
    if response.url != login_url and 'login' not in response.url:
        print(f"Login exitoso, redirigido a: {response.url}")
        return True
    else:
        print(f"Login fallido, URL actual: {response.url}")
        if 'error' in response.text.lower():
            soup = BeautifulSoup(response.text, 'html.parser')
            error = soup.find('div', {'class': 'error'})
            if error:
                print(f"Error de login: {error.text}")
        return False

def search_product(code):
    print(f"\nBuscando producto con código: {code}")
    
    # Acceder a la página de consulta
    query_url = f"{base_url}/query/"
    response = session.get(query_url)
    
    if response.status_code != 200:
        print(f"Error al acceder a la página de consulta: {response.status_code}")
        return []
    
    # Extraer el token CSRF
    soup = BeautifulSoup(response.text, 'html.parser')
    csrf_input = soup.find('input', {'name': 'csrfmiddlewaretoken'})
    
    if not csrf_input:
        print("No se pudo encontrar el token CSRF en la página de consulta")
        return []
    
    csrf_token = csrf_input['value']
    
    # Realizar la búsqueda
    search_data = {
        'search_term': code,
        'csrfmiddlewaretoken': csrf_token
    }
    
    headers = {
        'Referer': query_url
    }
    
    response = session.post(query_url, data=search_data, headers=headers)
    
    if response.status_code != 200:
        print(f"Error al realizar la búsqueda: {response.status_code}")
        return []
    
    # Analizar los resultados
    soup = BeautifulSoup(response.text, 'html.parser')
    table = soup.find('table')
    
    if not table:
        print("No se encontró la tabla de resultados")
        return []
    
    results = []
    rows = table.find_all('tr')
    
    for row in rows:
        cells = row.find_all('td')
        if cells:
            item = {
                'codigo': cells[0].text.strip() if len(cells) > 0 else '',
                'descripcion': cells[1].text.strip() if len(cells) > 1 else '',
                'precio': cells[2].text.strip() if len(cells) > 2 else '',
                'stock': cells[3].text.strip() if len(cells) > 3 else ''
            }
            
            # Solo agregar si es un producto (no información de condiciones de pago)
            if not item['codigo'].lower().startswith('condición') and not item['codigo'].lower().startswith('descuento'):
                results.append(item)
    
    print(f"Se encontraron {len(results)} resultados")
    return results

def main():
    print("Iniciando prueba de conexión con casa central...")
    
    # Paso 1: Login
    if not login():
        print("No se pudo iniciar sesión")
        return
    
    # Paso 2: Buscar un producto específico
    results = search_product('6203')
    
    if results:
        print("\nResultados encontrados:")
        for i, result in enumerate(results):
            print(f"{i+1}. Código: {result['codigo']}")
            print(f"   Descripción: {result['descripcion']}")
            print(f"   Precio: {result['precio']}")
            print(f"   Stock: {result['stock']}")
            print()
    
    print("Prueba completada")

if __name__ == "__main__":
    main()