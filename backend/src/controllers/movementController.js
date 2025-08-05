const Movement = require('../models/Movement');
const Bearing = require('../models/Bearing');

// Get all movements with pagination and filters
exports.getAllMovements = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Filters
    const query = {};
    
    if (req.query.bearingId) {
      query.bearingId = req.query.bearingId;
    }
    
    if (req.query.type) {
      query.type = req.query.type.toUpperCase();
    }
    
    if (req.query.startDate && req.query.endDate) {
      query.createdAt = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate),
      };
    }
    
    // Get movements with pagination
    const movements = await Movement.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('bearingId', 'code description brand');
      
    // Get total count
    const total = await Movement.countDocuments(query);
    
    res.json({
      movements,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get movement by ID
exports.getMovementById = async (req, res) => {
  try {
    const movement = await Movement.findById(req.params.id)
      .populate('bearingId', 'code description brand');
      
    if (!movement) {
      return res.status(404).json({ message: 'Movement not found' });
    }
    
    res.json(movement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create stock movement
exports.createMovement = async (req, res) => {
  try {
    const { bearingId, type, quantity, notes } = req.body;
    
    // Validate input
    if (!bearingId || !type || !quantity) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Check if bearing exists
    const bearing = await Bearing.findById(bearingId);
    if (!bearing) {
      return res.status(404).json({ message: 'Bearing not found' });
    }
    
    // Validate movement type
    if (type !== 'IN' && type !== 'OUT') {
      return res.status(400).json({ message: 'Invalid movement type' });
    }
    
    // Validate quantity
    if (quantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }
    
    // Check if there's enough stock for OUT movement
    if (type === 'OUT' && bearing.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    
    // Calculate new stock
    const previousStock = bearing.stock;
    const newStock = type === 'IN' ? previousStock + quantity : previousStock - quantity;
    
    // Create movement
    const movement = new Movement({
      bearingId,
      type,
      quantity,
      previousStock,
      newStock,
      notes,
      userId: req.user._id,
      deviceInfo: req.body.deviceInfo || 'Web App',
    });
    
    // Save movement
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

// Get stock alerts (items below minimum stock)
exports.getStockAlerts = async (req, res) => {
  try {
    const alerts = await Bearing.find({
      $expr: { $lt: ['$stock', '$minStock'] }
    }).sort({ stock: 1 });
    
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get stock movement statistics
exports.getMovementStats = async (req, res) => {
  try {
    // Get date range
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate) 
      : new Date(new Date().setDate(new Date().getDate() - 30)); // Last 30 days by default
      
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate) 
      : new Date();
    
    // Get total movements by type
    const movementsByType = await Movement.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);
    
    // Get top 5 bearings with most movements
    const topBearings = await Movement.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$bearingId',
          count: { $sum: 1 },
          totalIn: {
            $sum: {
              $cond: [{ $eq: ['$type', 'IN'] }, '$quantity', 0]
            }
          },
          totalOut: {
            $sum: {
              $cond: [{ $eq: ['$type', 'OUT'] }, '$quantity', 0]
            }
          }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: 'bearings',
          localField: '_id',
          foreignField: '_id',
          as: 'bearing'
        }
      },
      {
        $unwind: '$bearing'
      },
      {
        $project: {
          _id: 1,
          count: 1,
          totalIn: 1,
          totalOut: 1,
          code: '$bearing.code',
          description: '$bearing.description'
        }
      }
    ]);
    
    res.json({
      movementsByType,
      topBearings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};