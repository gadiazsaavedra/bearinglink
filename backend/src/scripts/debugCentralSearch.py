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
        
        print(f"\n4. Realizando búsqueda con código: {code}")
        search_data = {
            'search_term': code,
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
        
        # Buscar la tabla de resultados
        table = soup.find('table')
        if not table:
            print("No se encontró la tabla de resultados")
            
            # Buscar mensajes de error o información
            messages = soup.find_all('div', class_='alert')
            for msg in messages:
                print(f"Mensaje encontrado: {msg.text.strip()}")
            
            return
        
        # Extraer los resultados
        results = []
        rows = table.find_all('tr')
        
        print(f"Se encontraron {len(rows) - 1} filas en la tabla")  # -1 para excluir el encabezado
        
        for i, row in enumerate(rows):
            if i == 0:  # Encabezado
                headers = [th.text.strip() for th in row.find_all('th')]
                print(f"Encabezados: {headers}")
                continue
                
            cells = row.find_all('td')
            if cells:
                item = {
                    'codigo': cells[0].text.strip() if len(cells) > 0 else '',
                    'descripcion': cells[1].text.strip() if len(cells) > 1 else '',
                    'precio': cells[2].text.strip() if len(cells) > 2 else '',
                    'stock': cells[3].text.strip() if len(cells) > 3 else ''
                }
                results.append(item)
                print(f"Fila {i}: {item}")
        
        print(f"\nTotal de resultados: {len(results)}")
    
    except Exception as e:
        print(f"Error durante la búsqueda: {str(e)}")

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Uso: python debugCentralSearch.py <código>")
        sys.exit(1)
    
    code = sys.argv[1]
    print(f"Depurando búsqueda para código: {code}")
    
    if login():
        search_product(code)
    else:
        print("No se pudo iniciar sesión")