import React, { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Alert,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import KeyboardIcon from '@mui/icons-material/Keyboard';

// Componente TabPanel para las pestañas
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`scanner-tabpanel-${index}`}
      aria-labelledby={`scanner-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const IOSScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [tabValue, setTabValue] = useState(1); // Iniciar en la pestaña manual
  const [manualCode, setManualCode] = useState('');
  
  // Manejar cambio de pestaña
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  // Manejar envío del código manual
  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim() && onScan) {
      setOpen(false);
      onScan(manualCode.trim());
    }
  };
  
  const handleOpen = () => {
    setManualCode('');
    setOpen(true);
  };
  
  const handleClose = () => {
    setOpen(false);
  };
  
  // Manejar el escaneo nativo de iOS
  const handleIOSScan = () => {
    // Crear un input de tipo file con accept="image/*" y capture="environment"
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    
    // Manejar el cambio (cuando el usuario toma una foto)
    input.onchange = (e) => {
      // En un caso real, aquí procesaríamos la imagen para detectar códigos
      // Pero para simplificar, solo mostraremos un mensaje
      alert('En iOS, esta función requiere procesamiento de imágenes en el servidor. Por favor, usa la entrada manual.');
    };
    
    // Simular clic en el input
    input.click();
  };
  
  return (
    <>
      <Button
        variant="contained"
        color="primary"
        startIcon={<QrCodeScannerIcon />}
        onClick={handleOpen}
      >
        {buttonText}
      </Button>
      
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{dialogTitle}</DialogTitle>
        <DialogContent>
          <Paper sx={{ width: '100%', mb: 2 }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="fullWidth"
              indicatorColor="primary"
              textColor="primary"
            >
              <Tab icon={<QrCodeScannerIcon />} label="Cámara" />
              <Tab icon={<KeyboardIcon />} label="Manual" />
            </Tabs>
          </Paper>
          
          <TabPanel value={tabValue} index={0}>
            <Alert severity="info" sx={{ mb: 2 }}>
              El escáner de cámara no está disponible en Safari iOS. Por favor, usa la entrada manual o abre BearingLink en Chrome.
            </Alert>
            
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <Button 
                variant="contained" 
                color="primary"
                onClick={handleIOSScan}
              >
                Abrir cámara (experimental)
              </Button>
            </Box>
            
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
              Esta función puede no funcionar correctamente en iOS
            </Typography>
          </TabPanel>
          
          <TabPanel value={tabValue} index={1}>
            <Box component="form" onSubmit={handleManualSubmit}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ingresa el código manualmente:
              </Typography>
              
              <TextField
                autoFocus
                fullWidth
                label="Código"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                variant="outlined"
                margin="normal"
              />
              
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button 
                  type="submit"
                  variant="contained" 
                  color="primary"
                  disabled={!manualCode.trim()}
                >
                  Aceptar
                </Button>
              </Box>
            </Box>
          </TabPanel>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default IOSScanner;