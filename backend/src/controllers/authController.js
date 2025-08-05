const User = require('../models/User');
const { generateToken } = require('../config/jwt');
const centralAuthService = require('../services/centralAuthService');

// User login
exports.login = async (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    const { username, password } = req.body;
    
    // Validate input
    if (!username || !password) {
      console.log('Missing username or password');
      return res.status(400).json({ message: 'Username and password are required' });
    }
    
    // Primero intentar validar contra casa central
    const centralResult = await centralAuthService.validateCredentials(username, password);
    
    if (centralResult.success) {
      // Las credenciales son válidas en casa central
      console.log('Credenciales validadas en casa central');
      
      // Buscar si el usuario ya existe en nuestra base de datos
      let user = await User.findOne({ username });
      
      if (!user) {
        // Si el usuario no existe, crearlo
        console.log('Creando usuario local para:', username);
        user = new User({
          username,
          password, // Se hasheará automáticamente
          name: centralResult.userData?.name || username,
          role: 'user',
          isActive: true
        });
        
        await user.save();
      } else {
        // Si el usuario existe pero está desactivado, activarlo
        if (!user.isActive) {
          user.isActive = true;
          await user.save();
        }
      }
      
      // Generar token JWT
      const token = generateToken(user);
      
      return res.json({
        token,
        user: {
          id: user._id,
          username: user.username,
          name: user.name,
          role: user.role,
        },
      });
    }
    
    // Si no se validó en casa central, intentar con la base de datos local
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ message: 'User account is disabled' });
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = generateToken(user);
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: error.message });
  }
};

// Register new user (admin only)
exports.register = async (req, res) => {
  try {
    const { username, password, name, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    
    // Create new user
    const user = new User({
      username,
      password,
      name,
      role: role || 'user',
    });
    
    await user.save();
    
    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};