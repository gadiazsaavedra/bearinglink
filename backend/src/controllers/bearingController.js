const Bearing = require('../models/Bearing');
const Movement = require('../models/Movement');

// Get all bearings with pagination and advanced filters
exports.getAllBearings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Build query based on filters
    let query = { estado: { $ne: 'archivado' } }; // Por defecto, no mostrar archivados
    
    // Text search
    if (req.query.search) {
      if (req.query.barcodeScan === 'true') {
        // Búsqueda exacta por código de barras
        query = {
          $or: [
            { barcode: req.query.search },
            { articulo: req.query.search },
            { code: req.query.search },
          ],
        };
      } else {
        // Búsqueda normal con regex
        query = {
          $or: [
            { articulo: { $regex: req.query.search, $options: 'i' } },
            { code: { $regex: req.query.search, $options: 'i' } },
            { marca: { $regex: req.query.search, $options: 'i' } },
            { brand: { $regex: req.query.search, $options: 'i' } },
            { barcode: { $regex: req.query.search, $options: 'i' } },
          ],
        };
      }
    }
    
    // Filter by brand
    if (req.query.brand) {
      query.$or = [
        { marca: { $regex: req.query.brand, $options: 'i' } },
        { brand: { $regex: req.query.brand, $options: 'i' } }
      ];
    }
    
    // Filter by category/familia
    if (req.query.category) {
      query.$or = [
        { familia: { $regex: req.query.category, $options: 'i' } },
        { category: { $regex: req.query.category, $options: 'i' } }
      ];
    }
    
    // Filter by stock status
    if (req.query.stockStatus) {
      switch (req.query.stockStatus) {
        case 'inStock':
          query.stock = { $gt: 0 };
          break;
        case 'outOfStock':
          query.stock = 0;
          break;
        case 'lowStock':
          query.$expr = { $lt: ['$stock', '$minStock'] };
          break;
      }
    }
    
    // Sort options
    let sortOption = { articulo: 1 }; // Default sort by articulo
    if (req.query.sortBy) {
      let sortField = req.query.sortBy;
      
      // Map old field names to new ones
      if (sortField === 'code') sortField = 'articulo';
      if (sortField === 'brand') sortField = 'marca';
      if (sortField === 'category') sortField = 'familia';
      if (sortField === 'price') sortField = 'precioLista';
      
      const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
      sortOption = { [sortField]: sortOrder };
    }
    
    // Execute query with pagination
    const bearings = await Bearing.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit);
      
    const total = await Bearing.countDocuments(query);
    
    // Get unique brands and categories for filters
    const brands = await Bearing.distinct('marca').then(result => 
      result.length ? result : Bearing.distinct('brand')
    );
    const categories = await Bearing.distinct('familia').then(result => 
      result.length ? result : Bearing.distinct('category')
    );
    
    res.json({
      bearings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      filters: {
        brands,
        categories
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get bearing by ID
exports.getBearingById = async (req, res) => {
  try {
    const bearing = await Bearing.findById(req.params.id);
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    res.json(bearing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get bearing by barcode or articulo
exports.getBearingByBarcode = async (req, res) => {
  try {
    const barcode = req.params.barcode;
    const bearing = await Bearing.findOne({ 
      $or: [
        { barcode },
        { articulo: barcode },
        { code: barcode }
      ]
    });
    
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    
    res.json(bearing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new bearing
exports.createBearing = async (req, res) => {
  try {
    // Verificar si ya existe un rodamiento con el mismo artículo
    const existingBearing = await Bearing.findOne({ articulo: req.body.articulo });
    if (existingBearing) {
      return res.status(400).json({ 
        message: `Ya existe un rodamiento con el artículo ${req.body.articulo}`,
        duplicateField: 'articulo'
      });
    }
    
    // Verificar si ya existe un rodamiento con el mismo código de barras (si se proporciona)
    if (req.body.barcode) {
      const existingBarcode = await Bearing.findOne({ barcode: req.body.barcode });
      if (existingBarcode) {
        return res.status(400).json({ 
          message: `Ya existe un rodamiento con el código de barras ${req.body.barcode}`,
          duplicateField: 'barcode'
        });
      }
    }
    
    const bearing = new Bearing(req.body);
    const savedBearing = await bearing.save();
    res.status(201).json(savedBearing);
  } catch (error) {
    // Manejar errores de MongoDB
    if (error.code === 11000) {
      // Error de duplicación
      const field = Object.keys(error.keyPattern)[0];
      const value = error.keyValue[field];
      return res.status(400).json({ 
        message: `Ya existe un rodamiento con el ${field === 'articulo' ? 'artículo' : 'código de barras'} ${value}`,
        duplicateField: field
      });
    }
    res.status(400).json({ message: error.message });
  }
};

// Update bearing
exports.updateBearing = async (req, res) => {
  try {
    const bearing = await Bearing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    
    res.json(bearing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete bearing
exports.deleteBearing = async (req, res) => {
  try {
    const bearing = await Bearing.findById(req.params.id);
    
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    
    // Si se solicita eliminación física
    if (req.query.hardDelete === 'true') {
      await Bearing.findByIdAndDelete(req.params.id);
      // También eliminar movimientos relacionados
      await Movement.deleteMany({ bearingId: req.params.id });
      return res.json({ message: 'Bearing permanently deleted' });
    }
    
    // Eliminación lógica (cambiar estado)
    bearing.estado = 'archivado';
    await bearing.save();
    
    res.json({ message: 'Bearing archived successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Change bearing status
exports.changeBearingStatus = async (req, res) => {
  try {
    const { estado } = req.body;
    
    if (!['activo', 'descontinuado', 'archivado'].includes(estado)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const bearing = await Bearing.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true }
    );
    
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    
    res.json(bearing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register stock movement (in/out)
exports.registerMovement = async (req, res) => {
  try {
    const { bearingId, type, quantity, notes, userId, deviceInfo } = req.body;
    
    const bearing = await Bearing.findById(bearingId);
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    
    const previousStock = bearing.stock;
    let newStock;
    
    if (type === 'IN') {
      newStock = previousStock + quantity;
    } else if (type === 'OUT') {
      if (previousStock < quantity) {
        return res.status(400).json({ message: 'Insufficient stock' });
      }
      newStock = previousStock - quantity;
    } else {
      return res.status(400).json({ message: 'Invalid movement type' });
    }
    
    // Create movement record
    const movement = new Movement({
      bearingId,
      type,
      quantity,
      previousStock,
      newStock,
      notes,
      userId,
      deviceInfo,
    });
    
    await movement.save();
    
    // Update bearing stock
    bearing.stock = newStock;
    bearing.lastMovement = new Date();
    await bearing.save();
    
    res.status(201).json({ movement, bearing });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};