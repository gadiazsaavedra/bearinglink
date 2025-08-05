import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Alert, TouchableOpacity } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useNavigation } from '@react-navigation/native';
import { Button, ActivityIndicator } from 'react-native-paper';
import axios from 'axios';

// API URL
const API_URL = 'http://192.168.1.100:5000'; // Cambiar por la IP de tu servidor local

export default function ScannerScreen() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = async ({ type, data }) => {
    setScanned(true);
    setLoading(true);
    
    try {
      // Buscar el rodamiento por código de barras
      const response = await axios.get(`${API_URL}/api/bearings/barcode/${data}`);
      const bearing = response.data;
      
      // Registrar la salida de stock
      await axios.post(`${API_URL}/api/bearings/movement`, {
        bearingId: bearing._id,
        type: 'OUT',
        quantity: 1,
        notes: 'Salida registrada desde aplicación móvil',
        deviceInfo: 'Mobile App'
      });
      
      // Navegar al detalle del rodamiento
      navigation.navigate('BearingDetail', { bearing });
      
      Alert.alert(
        'Éxito',
        `Se ha registrado la salida de 1 unidad de ${bearing.description}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error al procesar el código de barras:', error);
      
      if (error.response?.status === 404) {
        Alert.alert(
          'No encontrado',
          'No se encontró ningún rodamiento con este código de barras.',
          [{ text: 'OK' }]
        );
      } else if (error.response?.status === 400) {
        Alert.alert(
          'Error',
          'Stock insuficiente para realizar la operación.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Error',
          'Ocurrió un error al procesar el código de barras.',
          [{ text: 'OK' }]
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text>Solicitando permiso de cámara...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No hay acceso a la cámara</Text>
        <Button 
          mode="contained" 
          onPress={() => navigation.navigate('Home')}
          style={styles.button}
        >
          Volver al inicio
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.overlay}>
        <View style={styles.scanArea} />
      </View>
      
      <View style={styles.bottomContainer}>
        <Text style={styles.instructions}>
          Escanea el código de barras del rodamiento para registrar su salida
        </Text>
        
        {loading ? (
          <ActivityIndicator size="large" color="#1976d2" />
        ) : scanned && (
          <Button 
            mode="contained" 
            onPress={() => setScanned(false)}
            style={styles.button}
          >
            Escanear otro código
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  scanArea: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#1976d2',
    backgroundColor: 'transparent',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
  },
  instructions: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  button: {
    width: '80%',
    marginTop: 10,
  },
  text: {
    fontSize: 16,
    marginBottom: 20,
  },
});