const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Verify JWT Token
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const [users] = await db.query(
      'SELECT id, name, email, role, department_id FROM users WHERE id = ? AND is_active = TRUE',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

// Department-based authorization
exports.authorizeDepartment = async (req, res, next) => {
  try {
    const caseId = req.params.id;
    
    const [cases] = await db.query(
      'SELECT current_department_id FROM cases WHERE id = ?',
      [caseId]
    );

    if (cases.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Admin can access all cases
    if (req.user.role === 'admin') {
      return next();
    }

    // Department users can only access cases in their department
    if (req.user.department_id !== cases[0].current_department_id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this case'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authorization error',
      error: error.message
    });
  }
};