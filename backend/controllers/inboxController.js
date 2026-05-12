const db = require('../config/database');

// @desc    Get department inbox
// @route   GET /api/departments/inbox
// @access  Private
exports.getInbox = async (req, res) => {
  try {
    if (!req.user.department_id) {
      return res.status(400).json({
        success: false,
        message: 'User not assigned to any department'
      });
    }

    const [cases] = await db.query(
      `SELECT c.*, 
              u.name as initiated_by_name,
              d.name as current_department_name
       FROM cases c
       LEFT JOIN users u ON c.initiated_by = u.id
       LEFT JOIN departments d ON c.current_department_id = d.id
       WHERE c.current_department_id = ? 
         AND c.status NOT IN ('closed', 'rejected')
       ORDER BY c.priority DESC, c.created_at DESC`,
      [req.user.department_id]
    );

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get department outbox
// @route   GET /api/departments/outbox
// @access  Private
exports.getOutbox = async (req, res) => {
  try {
    if (!req.user.department_id) {
      return res.status(400).json({
        success: false,
        message: 'User not assigned to any department'
      });
    }

    const [cases] = await db.query(
      `SELECT DISTINCT c.*, 
              u.name as initiated_by_name,
              d.name as current_department_name
       FROM cases c
       LEFT JOIN users u ON c.initiated_by = u.id
       LEFT JOIN departments d ON c.current_department_id = d.id
       INNER JOIN case_history ch ON c.id = ch.case_id
       WHERE ch.from_department_id = ? 
         AND ch.action_type = 'forward'
       ORDER BY ch.created_at DESC`,
      [req.user.department_id]
    );

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};