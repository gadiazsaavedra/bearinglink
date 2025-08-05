const xlsx = require('xlsx');
const fs = require('fs');
const Bearing = require('../models/Bearing');

// Posibles nombres de campo para cada propiedad del modelo
const fieldMappings = {
  articulo: ['articulo', 'listado de stock', 'code', 'codigo', 'cod', 'sku', 'id', 'reference', 'referencia', 'part_number', 'partnumber'],
  marca: ['marca', '__empty', 'brand', 'fabricante', 'manufacturer', 'make'],
  familia: ['familia', 'fam', '__empty_1', 'category', 'categoria', 'tipo', 'type', 'family', 'grupo', 'group'],
  precioLista: ['p.lista', '__empty_2', 'price', 'precio', 'costo', 'cost', 'valor', 'value', 'importe'],
  precioCpa: ['p.cpa', '__empty_3', 'purchase_price', 'precio_compra', 'costo_compra'],
  stock: ['stock', '__empty_4', 'cantidad', 'quantity', 'qty', 'inventario', 'inventory', 'existencia', 'disponible', 'available'],
  // Mantenemos estos para compatibilidad
  code: ['articulo', 'listado de stock', 'code', 'codigo', 'cod', 'sku', 'id', 'reference', 'referencia', 'part_number', 'partnumber'],
  description: ['articulo', 'listado de stock', 'description', 'descripcion', 'desc', 'nombre', 'name', 'title', 'producto', 'product'],
  brand: ['marca', '__empty', 'brand', 'fabricante', 'manufacturer', 'make'],
  category: ['familia', 'fam', '__empty_1', 'category', 'categoria', 'tipo', 'type', 'family', 'grupo', 'group'],
  price: ['p.lista', '__empty_2', 'price', 'precio', 'costo', 'cost', 'valor', 'value', 'importe'],
  barcode: ['barcode', 'codigobarras', 'codigo_barras', 'ean', 'upc', 'gtin'],
  location: ['location', 'ubicacion', 'almacen', 'warehouse', 'storage', 'position', 'posicion', 'estanteria'],
  minStock: ['minstock', 'stock_minimo', 'stockminimo', 'min_qty', 'minimum', 'minimo', 'reorder_point', 'reorder'],
};

// Import data from Excel file (supports both XLS and XLSX formats)
exports.importFromExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Configure options for both XLS and XLSX formats
    const options = {
      cellDates: true,
      cellNF: false,
      cellText: false,
      raw: false
    };
    
    const workbook = xlsx.readFile(req.file.path, options);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    let data = xlsx.utils.sheet_to_json(sheet);
    
    // Check if this is the specific format with "Listado de Stock" column
    const hasListadoDeStock = data.length > 0 && data[0]['Listado de Stock'];
    
    if (hasListadoDeStock) {
      // Skip header row if it exists
      if (data[0]['Listado de Stock'] === 'Articulo') {
        data = data.slice(1);
      }
      
      // Pre-process data to handle the specific format
      data = data.map(item => {
        return {
          articulo: item['Listado de Stock'] || '',
          marca: item['__EMPTY'] || '',
          familia: item['__EMPTY_1'] || '',
          precioLista: parseFloat(item['__EMPTY_2']) || 0,
          precioCpa: parseFloat(item['__EMPTY_3']) || 0,
          stock: parseInt(item['__EMPTY_4']) || 0,
          // Mantener compatibilidad con campos antiguos
          code: item['Listado de Stock'] || '',
          description: item['Listado de Stock'] || '',
          brand: item['__EMPTY'] || '',
          category: item['__EMPTY_1'] || '',
          price: parseFloat(item['__EMPTY_2']) || 0
        };
      });
    }

    // Process and save data
    const results = await processImportData(data);

    // Delete temporary file
    fs.unlinkSync(req.file.path);

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Import data from text file
exports.importFromText = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileContent = fs.readFileSync(req.file.path, 'utf8');
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    // Assuming tab-delimited or comma-delimited format
    const delimiter = fileContent.includes('\t') ? '\t' : ',';
    
    // Parse header
    const headers = lines[0].split(delimiter).map(h => h.trim());
    
    // Parse data
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(delimiter);
      if (values.length === headers.length) {
        const row = {};
        headers.forEach((header, index) => {
          row[header] = values[index].trim();
        });
        data.push(row);
      }
    }

    // Process and save data
    const results = await processImportData(data);

    // Delete temporary file
    fs.unlinkSync(req.file.path);

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helper function to process import data
async function processImportData(data) {
  const results = {
    total: data.length,
    created: 0,
    updated: 0,
    errors: [],
    mappedFields: {},
  };

  // Detect field names from the first item
  if (data.length > 0) {
    const firstItem = data[0];
    const fieldMap = detectFieldMapping(firstItem);
    results.mappedFields = fieldMap;
  }

  // Function to detect field mapping from the first item
function detectFieldMapping(item) {
  const detectedFields = {};
  const itemKeys = Object.keys(item).map(k => k.toLowerCase());
  
  // For each model field, find the matching column in the import file
  for (const [modelField, possibleNames] of Object.entries(fieldMappings)) {
    // Find the first matching field name
    const matchedField = itemKeys.find(key => 
      possibleNames.includes(key.toLowerCase()) ||
      possibleNames.some(name => key.toLowerCase().includes(name.toLowerCase()))
    );
    
    if (matchedField) {
      // Store the original case of the field name
      detectedFields[modelField] = Object.keys(item).find(k => 
        k.toLowerCase() === matchedField
      );
    }
  }
  
  return detectedFields;
}

// Function to map an item to our model using the detected field mapping
function mapItemToModel(item) {
  // Default mapping for common field names
  const bearingData = {
    code: '',
    description: '',
    brand: '',
    category: '',
    stock: 0,
    price: 0,
    barcode: '',
    location: '',
    minStock: 1,
  };
  
  // Special case for the specific format with "Listado de Stock"
  if (item.code && item.description && item.brand !== undefined && item.stock !== undefined) {
    // This is pre-processed data from the specific format
    return item;
  }
  
  // Try to find values using all possible field names
  for (const [modelField, possibleNames] of Object.entries(fieldMappings)) {
    // Check all possible field names
    for (const fieldName of possibleNames) {
      // Try case-insensitive match
      const matchingKey = Object.keys(item).find(k => 
        k.toLowerCase() === fieldName.toLowerCase() ||
        k.toLowerCase().includes(fieldName.toLowerCase())
      );
      
      if (matchingKey && item[matchingKey] !== undefined && item[matchingKey] !== '') {
        // Convert to appropriate type based on field
        if (modelField === 'stock' || modelField === 'minStock') {
          bearingData[modelField] = parseInt(item[matchingKey]) || 0;
        } else if (modelField === 'price') {
          bearingData[modelField] = parseFloat(item[matchingKey]) || 0;
        } else {
          bearingData[modelField] = item[matchingKey].toString();
        }
        break; // Stop after finding first match
      }
    }
  }
  
  // If we have a code but no description, use the code as description
  if (bearingData.code && !bearingData.description) {
    bearingData.description = bearingData.code;
  }
  
  return bearingData;
}

for (const item of data) {
    try {
      // Map fields from import file to our model using detected mapping
      const bearingData = mapItemToModel(item);


      // Validate required fields
      if (!bearingData.code || !bearingData.description) {
        results.errors.push(`Missing required fields for item: ${JSON.stringify(item)}`);
        continue;
      }

      // Check if bearing already exists
      const existingBearing = await Bearing.findOne({ code: bearingData.code });

      if (existingBearing) {
        // Update existing bearing
        await Bearing.updateOne({ _id: existingBearing._id }, bearingData);
        results.updated++;
      } else {
        // Create new bearing
        await Bearing.create(bearingData);
        results.created++;
      }
    } catch (error) {
      results.errors.push(`Error processing item: ${JSON.stringify(item)} - ${error.message}`);
    }
  }

  return results;
}