import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import BarcodeScanner from '../components/BarcodeScanner';
import { API_URL } from '../context/AuthContext';

const ScanScreen = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [bearing, setBearing] = useState(null);
  const [error, setError] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [quantity, setQuantity] = useState('1');
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [movementType, setMovementType] = useState('OUT');
  const [notes, setNotes] = useState('');
  const [movementLoading, setMovementLoading] = useState(false);

  const handleSearch = async () => {
    if (!code.trim()) {
      Alert.alert('Error', 'Ingrese un código para buscar');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setBearing(null);

      const response = await axios.get(`${API_URL}/api/bearings/search`, {
        params: { code: code.trim() },
      });

      if (response.data && response.data.length > 0) {
        setBearing(response.data[0]);
      } else {
        setError('No se encontró ningún rodamiento con ese código');
      }
    } catch (err) {
      console.error('Error searching bearing:', err);
      setError('Error al buscar el rodamiento');
    } finally {
      setLoading(false);
    }
  };

  const handleScan = (data) => {
    setCode(data);
    setShowScanner(false);
    handleSearch();
  };

  const handleOpenMovementModal = (type) => {
    setMovementType(type);
    setQuantity('1');
    setNotes('');
    setShowMovementModal(true);
  };

  const handleRegisterMovement = async () => {
    if (!bearing) return;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Error', 'La cantidad debe ser un número mayor a 0');
      return;
    }

    if (movementType === 'OUT' && qty > bearing.stock) {
      Alert.alert('Error', 'No hay suficiente stock disponible');
      return;
    }

    try {
      setMovementLoading(true);

      await axios.post(`${API_URL}/api/movements`, {
        bearingId: bearing._id,
        type: movementType,
        quantity: qty,
        notes,
        deviceInfo: 'Mobile App',
      });

      // Refresh bearing data
      const response = await axios.get(`${API_URL}/api/bearings/${bearing._id}`);
      setBearing(response.data);

      setShowMovementModal(false);
      Alert.alert(
        'Éxito',
        `Se ha registrado ${movementType === 'IN' ? 'la entrada' : 'la salida'} correctamente`
      );
    } catch (err) {
      console.error('Error registering movement:', err);
      Alert.alert(
        'Error',
        err.response?.data?.message || 'Error al registrar el movimiento'
      );
    } finally {
      setMovementLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Código o escanear"
          value={code}
          onChangeText={setCode}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.scanButton} onPress={() => setShowScanner(true)}>
          <Ionicons name="barcode-outline" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Ionicons name="search" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1976d2" />
          <Text style={styles.loadingText}>Buscando...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle" size={48} color="#f44336" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : bearing ? (
        <ScrollView style={styles.resultContainer}>
          <View style={styles.bearingHeader}>
            <Text style={styles.bearingCode}>{bearing.code}</Text>
            <Text style={styles.bearingDescription}>{bearing.description}</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Marca</Text>
              <Text style={styles.infoValue}>{bearing.brand || 'N/A'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Categoría</Text>
              <Text style={styles.infoValue}>{bearing.category || 'N/A'}</Text>
            </View>
          </View>

          <View style={styles.stockContainer}>
            <Text style={styles.stockLabel}>Stock Actual</Text>
            <Text
              style={[
                styles.stockValue,
                bearing.stock < bearing.minStock ? styles.lowStock : null,
              ]}
            >
              {bearing.stock}
            </Text>
            <Text style={styles.minStockText}>
              (Mínimo: {bearing.minStock})
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.inButton]}
              onPress={() => handleOpenMovementModal('IN')}
            >
              <Ionicons name="arrow-down" size={24} color="white" />
              <Text style={styles.buttonText}>Entrada</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.outButton,
                bearing.stock <= 0 ? styles.disabledButton : null,
              ]}
              onPress={() => handleOpenMovementModal('OUT')}
              disabled={bearing.stock <= 0}
            >
              <Ionicons name="arrow-up" size={24} color="white" />
              <Text style={styles.buttonText}>Salida</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.centerContainer}>
          <Ionicons name="scan" size={64} color="#ccc" />
          <Text style={styles.placeholderText}>
            Escanee un código de barras o ingrese un código para buscar
          </Text>
        </View>
      )}

      {/* Barcode Scanner Modal */}
      <Modal
        visible={showScanner}
        animationType="slide"
        onRequestClose={() => setShowScanner(false)}
      >
        <BarcodeScanner
          onScan={handleScan}
          onClose={() => setShowScanner(false)}
        />
      </Modal>

      {/* Movement Modal */}
      <Modal
        visible={showMovementModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMovementModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {movementType === 'IN' ? 'Registrar Entrada' : 'Registrar Salida'}
            </Text>

            <Text style={styles.modalSubtitle}>{bearing?.code}</Text>
            <Text style={styles.modalDescription}>{bearing?.description}</Text>

            <Text style={styles.inputLabel}>Cantidad:</Text>
            <TextInput
              style={styles.quantityInput}
              keyboardType="numeric"
              value={quantity}
              onChangeText={setQuantity}
            />

            <Text style={styles.inputLabel}>Notas:</Text>
            <TextInput
              style={styles.notesInput}
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholder="Opcional"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowMovementModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  movementType === 'IN' ? styles.inButton : styles.outButton,
                  movementLoading ? styles.disabledButton : null,
                ]}
                onPress={handleRegisterMovement}
                disabled={movementLoading}
              >
                {movementLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.confirmButtonText}>Confirmar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: 'white',
  },
  scanButton: {
    width: 50,
    height: 50,
    backgroundColor: '#ff9800',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginLeft: 8,
  },
  searchButton: {
    width: 50,
    height: 50,
    backgroundColor: '#1976d2',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginLeft: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#f44336',
    textAlign: 'center',
  },
  placeholderText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  resultContainer: {
    flex: 1,
  },
  bearingHeader: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  bearingCode: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  bearingDescription: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  infoItem: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  stockContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  stockLabel: {
    fontSize: 16,
    color: '#666',
  },
  stockValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  lowStock: {
    color: '#f44336',
  },
  minStockText: {
    fontSize: 14,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  inButton: {
    backgroundColor: '#4caf50',
  },
  outButton: {
    backgroundColor: '#f44336',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 8,
    marginBottom: 16,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 8,
    marginBottom: 16,
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    padding: 8,
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#666',
  },
  confirmButton: {
    padding: 8,
    borderRadius: 4,
    minWidth: 100,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ScanScreen;