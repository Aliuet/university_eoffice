const db = require('../config/database');

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private
exports.getDepartments = async (req, res) => {
  try {
    const [departments] = await db.query(
      `SELECT d.*, u.name as head_name
       FROM departments d
       LEFT JOIN users u ON d.head_user_id = u.id
       WHERE d.is_active = TRUE
       ORDER BY d.name`
    );

    res.status(200).json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single department
// @route   GET /api/departments/:id
// @access  Private
exports.getDepartment = async (req, res) => {
  try {
    const [departments] = await db.query(
      `SELECT d.*, u.name as head_name
       FROM departments d
       LEFT JOIN users u ON d.head_user_id = u.id
       WHERE d.id = ?`,
      [req.params.id]
    );

    if (departments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Get department statistics
    const [stats] = await db.query(
      `SELECT 
        COUNT(*) as total_cases,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_cases,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_cases,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_cases
       FROM cases
       WHERE current_department_id = ?`,
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...departments[0],
        statistics: stats[0]
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Create department
// @route   POST /api/departments
// @access  Private/Admin
exports.createDepartment = async (req, res) => {
  try {
    const { name, code, description, head_user_id } = req.body;

    // Check if department exists
    const [existing] = await db.query(
      'SELECT id FROM departments WHERE code = ? OR name = ?',
      [code, name]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Department with this code or name already exists'
      });
    }

    const [result] = await db.query(
      'INSERT INTO departments (name, code, description, head_user_id) VALUES (?, ?, ?, ?)',
      [name, code, description, head_user_id || null]
    );

    const [departments] = await db.query(
      'SELECT * FROM departments WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: departments[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private/Admin
exports.updateDepartment = async (req, res) => {
  try {
    const { name, code, description, head_user_id, is_active } = req.body;

    const [result] = await db.query(
      'UPDATE departments SET name = ?, code = ?, description = ?, head_user_id = ?, is_active = ? WHERE id = ?',
      [name, code, description, head_user_id, is_active, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const [departments] = await db.query(
      'SELECT * FROM departments WHERE id = ?',
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: departments[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private/Admin
exports.deleteDepartment = async (req, res) => {
  try {
    // Check if department has active cases
    const [cases] = await db.query(
      'SELECT COUNT(*) as count FROM cases WHERE current_department_id = ? AND status NOT IN ("closed", "rejected")',
      [req.params.id]
    );

    if (cases[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete department with active cases'
      });
    }

    const [result] = await db.query(
      'UPDATE departments SET is_active = FALSE WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Department deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};