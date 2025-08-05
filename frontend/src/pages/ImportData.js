import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Typography,
  Alert,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import TableChartIcon from '@mui/icons-material/TableChart';
import api from '../services/api';

const ImportData = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleImport = async (type) => {
    if (!file) {
      setError('Por favor seleccione un archivo');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await api.post(`/import/${type}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Error al importar el archivo'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Importación de Datos
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Seleccionar Archivo
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Seleccione un archivo Excel (.xls, .xlsx) o un archivo de texto delimitado (.csv, .txt) para importar datos de rodamientos.
              </Typography>

              <Box
                sx={{
                  border: '2px dashed #ccc',
                  borderRadius: 2,
                  p: 3,
                  textAlign: 'center',
                  mb: 3,
                  bgcolor: 'background.paper',
                }}
              >
                <input
                  accept=".xls,.xlsx,.csv,.txt"
                  style={{ display: 'none' }}
                  id="file-upload"
                  type="file"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload">
                  <Button
                    variant="contained"
                    component="span"
                    startIcon={<CloudUploadIcon />}
                  >
                    Seleccionar Archivo
                  </Button>
                </label>

                {file && (
                  <Box sx={{ mt: 2 }}>
                    <Chip
                      icon={
                        file.name.endsWith('.xlsx') || file.name.endsWith('.xls') ? (
                          <TableChartIcon />
                        ) : (
                          <DescriptionIcon />
                        )
                      }
                      label={file.name}
                      variant="outlined"
                    />
                  </Box>
                )}
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    disabled={!file || loading || (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls'))}
                    onClick={() => handleImport('excel')}
                  >
                    Importar Excel
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="secondary"
                    disabled={
                      !file ||
                      loading ||
                      (!file.name.endsWith('.csv') &&
                        !file.name.endsWith('.txt'))
                    }
                    onClick={() => handleImport('text')}
                  >
                    Importar Texto
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Instrucciones
              </Typography>
              <Typography variant="body2" paragraph>
                El sistema detectará automáticamente los campos del archivo y los mapeará al modelo de datos.
              </Typography>

              <Typography variant="subtitle2" gutterBottom>
                Campos soportados:
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText 
                    primary="Código" 
                    secondary="code, codigo, cod, sku, id, reference, etc." 
                  />
                </ListItem>
                <Divider component="li" />
                <ListItem>
                  <ListItemText 
                    primary="Descripción" 
                    secondary="description, descripcion, desc, nombre, name, etc." 
                  />
                </ListItem>
                <Divider component="li" />
                <ListItem>
                  <ListItemText 
                    primary="Marca" 
                    secondary="brand, marca, fabricante, manufacturer, etc." 
                  />
                </ListItem>
                <Divider component="li" />
                <ListItem>
                  <ListItemText 
                    primary="Stock" 
                    secondary="stock, cantidad, quantity, qty, etc." 
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {loading && (
          <Grid item xs={12}>
            <Box sx={{ width: '100%', mt: 2 }}>
              <LinearProgress />
            </Box>
          </Grid>
        )}

        {error && (
          <Grid item xs={12}>
            <Alert severity="error">{error}</Alert>
          </Grid>
        )}

        {result && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Resultado de la importación
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4">{result.total}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total de registros
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      {result.created}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Creados
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="info.main">
                      {result.updated}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Actualizados
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {result.mappedFields && Object.keys(result.mappedFields).length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Campos detectados:
                  </Typography>
                  <Grid container spacing={1}>
                    {Object.entries(result.mappedFields).map(([field, mappedTo]) => (
                      <Grid item key={field}>
                        <Chip
                          label={`${field}: ${mappedTo}`}
                          variant="outlined"
                          size="small"
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {result.errors && result.errors.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" color="error" gutterBottom>
                    Errores ({result.errors.length}):
                  </Typography>
                  <List dense>
                    {result.errors.slice(0, 5).map((error, index) => (
                      <ListItem key={index}>
                        <ListItemText primary={error} />
                      </ListItem>
                    ))}
                    {result.errors.length > 5 && (
                      <ListItem>
                        <ListItemText
                          primary={`... y ${result.errors.length - 5} errores más`}
                        />
                      </ListItem>
                    )}
                  </List>
                </Box>
              )}
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default ImportData;