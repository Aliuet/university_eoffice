const db = require('../config/database');

// @desc    Get admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Private/Admin
exports.getAdminDashboard = async (req, res) => {
  try {
    // Total statistics
    const [totalStats] = await db.query(`
      SELECT 
        COUNT(*) as total_cases,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_cases,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_cases,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_cases,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_cases,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_cases,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority_cases,
        SUM(CASE WHEN priority = 'medium' THEN 1 ELSE 0 END) as medium_priority_cases,
        SUM(CASE WHEN priority = 'low' THEN 1 ELSE 0 END) as low_priority_cases
      FROM cases
    `);

    // Department-wise distribution
    const [departmentStats] = await db.query(`
      SELECT 
        d.name as department_name,
        d.code as department_code,
        COUNT(c.id) as total_cases,
        SUM(CASE WHEN c.status = 'pending' THEN 1 ELSE 0 END) as pending_cases,
        SUM(CASE WHEN c.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_cases,
        SUM(CASE WHEN c.status = 'approved' THEN 1 ELSE 0 END) as approved_cases
      FROM departments d
      LEFT JOIN cases c ON d.id = c.current_department_id
      WHERE d.is_active = TRUE
      GROUP BY d.id, d.name, d.code
      ORDER BY total_cases DESC
    `);

    // Recent cases
    const [recentCases] = await db.query(`
      SELECT c.id, c.case_number, c.title, c.status, c.priority, c.created_at,
             u.name as initiated_by_name,
             d.name as current_department_name
      FROM cases c
      LEFT JOIN users u ON c.initiated_by = u.id
      LEFT JOIN departments d ON c.current_department_id = d.id
      ORDER BY c.created_at DESC
      LIMIT 10
    `);

    // Monthly trend
    const [monthlyTrend] = await db.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as total_cases,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_cases,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_cases
      FROM cases
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);

    // User statistics
    const [userStats] = await db.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_users,
        SUM(CASE WHEN role = 'department_user' THEN 1 ELSE 0 END) as department_users,
        SUM(CASE WHEN role = 'viewer' THEN 1 ELSE 0 END) as viewer_users,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active_users
      FROM users
    `);

    res.status(200).json({
      success: true,
      data: {
        overview: totalStats[0],
        departmentStats: departmentStats,
        recentCases: recentCases,
        monthlyTrend: monthlyTrend,
        userStats: userStats[0]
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

// @desc    Get department dashboard statistics
// @route   GET /api/dashboard/department
// @access  Private
exports.getDepartmentDashboard = async (req, res) => {
  try {
    if (!req.user.department_id) {
      return res.status(400).json({
        success: false,
        message: 'User not assigned to any department'
      });
    }

    // Department statistics
    const [deptStats] = await db.query(`
      SELECT 
        COUNT(*) as total_cases,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_cases,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_cases,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_cases,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_cases,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority_cases
      FROM cases
      WHERE current_department_id = ?
    `, [req.user.department_id]);

    // Recent inbox cases
    const [inboxCases] = await db.query(`
      SELECT c.id, c.case_number, c.title, c.status, c.priority, c.created_at,
             u.name as initiated_by_name
      FROM cases c
      LEFT JOIN users u ON c.initiated_by = u.id
      WHERE c.current_department_id = ?
        AND c.status NOT IN ('closed', 'rejected')
      ORDER BY c.priority DESC, c.created_at DESC
      LIMIT 10
    `, [req.user.department_id]);

    // Cases forwarded from this department
    const [forwardedCases] = await db.query(`
      SELECT COUNT(DISTINCT ch.case_id) as forwarded_count
      FROM case_history ch
      WHERE ch.from_department_id = ? 
        AND ch.action_type = 'forward'
        AND DATE(ch.created_at) >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `, [req.user.department_id]);

    // Activity timeline
    const [recentActivity] = await db.query(`
      SELECT ch.*, c.case_number, c.title,
             u.name as action_by_name,
             td.name as to_department_name
      FROM case_history ch
      LEFT JOIN cases c ON ch.case_id = c.id
      LEFT JOIN users u ON ch.action_by = u.id
      LEFT JOIN departments td ON ch.to_department_id = td.id
      WHERE ch.from_department_id = ? OR ch.to_department_id = ?
      ORDER BY ch.created_at DESC
      LIMIT 15
    `, [req.user.department_id, req.user.department_id]);

    res.status(200).json({
      success: true,
      data: {
        statistics: deptStats[0],
        inboxCases: inboxCases,
        forwardedCount: forwardedCases[0].forwarded_count,
        recentActivity: recentActivity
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