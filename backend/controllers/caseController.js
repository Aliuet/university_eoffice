const db = require('../config/database');

// Generate unique case number
const generateCaseNumber = async () => {
  const year = new Date().getFullYear();
  const [result] = await db.query(
    'SELECT COUNT(*) as count FROM cases WHERE YEAR(created_at) = ?',
    [year]
  );
  const count = result[0].count + 1;
  return `CASE/${year}/${String(count).padStart(5, '0')}`;
};

// Create history record
const createHistory = async (caseId, actionBy, actionType, data = {}) => {
  await db.query(
    `INSERT INTO case_history 
     (case_id, from_department_id, to_department_id, action_by, action_type, comment, status_before, status_after)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      caseId,
      data.from_department_id || null,
      data.to_department_id || null,
      actionBy,
      actionType,
      data.comment || null,
      data.status_before || null,
      data.status_after || null
    ]
  );
};

// Create notification
const createNotification = async (userId, caseId, title, message, type) => {
  await db.query(
    'INSERT INTO notifications (user_id, case_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
    [userId, caseId, title, message, type]
  );
};

// @desc    Get all cases
// @route   GET /api/cases
// @access  Private
exports.getCases = async (req, res) => {
  try {
    const { status, priority, department_id } = req.query;
    
    let query = `
      SELECT c.*, 
             u.name as initiated_by_name,
             d.name as current_department_name,
             d.code as current_department_code
      FROM cases c
      LEFT JOIN users u ON c.initiated_by = u.id
      LEFT JOIN departments d ON c.current_department_id = d.id
      WHERE 1=1
    `;
    
    const params = [];

    // Role-based filtering
    if (req.user.role === 'department_user') {
      query += ' AND c.current_department_id = ?';
      params.push(req.user.department_id);
    }

    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND c.priority = ?';
      params.push(priority);
    }

    if (department_id) {
      query += ' AND c.current_department_id = ?';
      params.push(department_id);
    }

    query += ' ORDER BY c.created_at DESC';

    const [cases] = await db.query(query, params);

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

// @desc    Get single case
// @route   GET /api/cases/:id
// @access  Private
exports.getCase = async (req, res) => {
  try {
    const [cases] = await db.query(
      `SELECT c.*, 
              u.name as initiated_by_name, u.email as initiated_by_email,
              d.name as current_department_name, d.code as current_department_code
       FROM cases c
       LEFT JOIN users u ON c.initiated_by = u.id
       LEFT JOIN departments d ON c.current_department_id = d.id
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (cases.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Get case history
    const [history] = await db.query(
      `SELECT ch.*,
              u.name as action_by_name,
              fd.name as from_department_name,
              td.name as to_department_name
       FROM case_history ch
       LEFT JOIN users u ON ch.action_by = u.id
       LEFT JOIN departments fd ON ch.from_department_id = fd.id
       LEFT JOIN departments td ON ch.to_department_id = td.id
       WHERE ch.case_id = ?
       ORDER BY ch.created_at ASC`,
      [req.params.id]
    );

    // Get attachments
    const [attachments] = await db.query(
      `SELECT a.*, u.name as uploaded_by_name
       FROM attachments a
       LEFT JOIN users u ON a.uploaded_by = u.id
       WHERE a.case_id = ?
       ORDER BY a.created_at DESC`,
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      data: {
        case: cases[0],
        history: history,
        attachments: attachments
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

// @desc    Create case
// @route   POST /api/cases
// @access  Private
exports.createCase = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { title, description, priority, current_department_id } = req.body;
    const caseNumber = await generateCaseNumber();

    const [result] = await connection.query(
      `INSERT INTO cases (case_number, title, description, initiated_by, current_department_id, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [caseNumber, title, description, req.user.id, current_department_id, priority]
    );

    const caseId = result.insertId;

    // Create history record
    await connection.query(
      `INSERT INTO case_history (case_id, to_department_id, action_by, action_type, status_after)
       VALUES (?, ?, ?, 'created', 'pending')`,
      [caseId, current_department_id, req.user.id]
    );

    // Notify department users
    const [deptUsers] = await connection.query(
      'SELECT id FROM users WHERE department_id = ? AND role = "department_user"',
      [current_department_id]
    );

    for (const user of deptUsers) {
      await connection.query(
        'INSERT INTO notifications (user_id, case_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
        [user.id, caseId, 'New Case Assigned', `Case ${caseNumber} has been assigned to your department`, 'case_assigned']
      );
    }

    await connection.commit();

    const [cases] = await db.query(
      `SELECT c.*, d.name as current_department_name
       FROM cases c
       LEFT JOIN departments d ON c.current_department_id = d.id
       WHERE c.id = ?`,
      [caseId]
    );

    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: cases[0]
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// @desc    Update case
// @route   PUT /api/cases/:id
// @access  Private
exports.updateCase = async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    const [result] = await db.query(
      'UPDATE cases SET title = ?, description = ?, priority = ? WHERE id = ?',
      [title, description, priority, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const [cases] = await db.query(
      `SELECT c.*, d.name as current_department_name
       FROM cases c
       LEFT JOIN departments d ON c.current_department_id = d.id
       WHERE c.id = ?`,
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      message: 'Case updated successfully',
      data: cases[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Forward case to another department
// @route   POST /api/cases/:id/forward
// @access  Private
exports.forwardCase = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { to_department_id, comment } = req.body;
    const caseId = req.params.id;

    // Get current case details
    const [cases] = await connection.query(
      'SELECT current_department_id, status FROM cases WHERE id = ?',
      [caseId]
    );

    if (cases.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const currentCase = cases[0];

    // Update case
    await connection.query(
      'UPDATE cases SET current_department_id = ?, status = "in_progress" WHERE id = ?',
      [to_department_id, caseId]
    );

    // Create history record
    await connection.query(
      `INSERT INTO case_history 
       (case_id, from_department_id, to_department_id, action_by, action_type, comment, status_before, status_after)
       VALUES (?, ?, ?, ?, 'forward', ?, ?, 'in_progress')`,
      [caseId, currentCase.current_department_id, to_department_id, req.user.id, comment, currentCase.status]
    );

    // Notify users in target department
    const [deptUsers] = await connection.query(
      'SELECT id FROM users WHERE department_id = ? AND role = "department_user"',
      [to_department_id]
    );

    const [caseDetails] = await connection.query(
      'SELECT case_number FROM cases WHERE id = ?',
      [caseId]
    );

    for (const user of deptUsers) {
      await connection.query(
        'INSERT INTO notifications (user_id, case_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
        [user.id, caseId, 'Case Forwarded', `Case ${caseDetails[0].case_number} has been forwarded to your department`, 'case_forwarded']
      );
    }

    await connection.commit();

    res.status(200).json({
      success: true,
      message: 'Case forwarded successfully'
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// @desc    Add comment to case
// @route   POST /api/cases/:id/comment
// @access  Private
exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;
    const caseId = req.params.id;

    // Get current case status
    const [cases] = await db.query(
      'SELECT current_department_id, status FROM cases WHERE id = ?',
      [caseId]
    );

    if (cases.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Create history record
    await db.query(
      `INSERT INTO case_history 
       (case_id, from_department_id, action_by, action_type, comment, status_after)
       VALUES (?, ?, ?, 'comment', ?, ?)`,
      [caseId, cases[0].current_department_id, req.user.id, comment, cases[0].status]
    );

    res.status(200).json({
      success: true,
      message: 'Comment added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update case status
// @route   PATCH /api/cases/:id/status
// @access  Private
exports.updateStatus = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { status, comment } = req.body;
    const caseId = req.params.id;

    // Get current case
    const [cases] = await connection.query(
      'SELECT status, current_department_id, initiated_by, case_number FROM cases WHERE id = ?',
      [caseId]
    );

    if (cases.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    const currentCase = cases[0];
    const statusBefore = currentCase.status;

    // Update case status
    const updateQuery = status === 'closed' 
      ? 'UPDATE cases SET status = ?, closed_at = NOW() WHERE id = ?'
      : 'UPDATE cases SET status = ? WHERE id = ?';
    
    await connection.query(updateQuery, [status, caseId]);

    // Create history record
    const actionType = status === 'approved' ? 'approve' : 
                       status === 'rejected' ? 'reject' : 
                       status === 'closed' ? 'close' : 'status_change';

    await connection.query(
      `INSERT INTO case_history 
       (case_id, from_department_id, action_by, action_type, comment, status_before, status_after)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [caseId, currentCase.current_department_id, req.user.id, actionType, comment, statusBefore, status]
    );

    // Notify case initiator
    const notificationTitle = status === 'approved' ? 'Case Approved' :
                             status === 'rejected' ? 'Case Rejected' :
                             status === 'closed' ? 'Case Closed' : 'Case Status Updated';
    
    const notificationType = status === 'approved' ? 'case_approved' :
                            status === 'rejected' ? 'case_rejected' : 'case_forwarded';

    await connection.query(
      'INSERT INTO notifications (user_id, case_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [currentCase.initiated_by, caseId, notificationTitle, 
       `Case ${currentCase.case_number} status has been updated to ${status}`, notificationType]
    );

    await connection.commit();

    res.status(200).json({
      success: true,
      message: 'Case status updated successfully'
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// @desc    Get case history
// @route   GET /api/cases/:id/history
// @access  Private
exports.getCaseHistory = async (req, res) => {
  try {
    const [history] = await db.query(
      `SELECT ch.*,
              u.name as action_by_name, u.email as action_by_email,
              fd.name as from_department_name, fd.code as from_department_code,
              td.name as to_department_name, td.code as to_department_code
       FROM case_history ch
       LEFT JOIN users u ON ch.action_by = u.id
       LEFT JOIN departments fd ON ch.from_department_id = fd.id
       LEFT JOIN departments td ON ch.to_department_id = td.id
       WHERE ch.case_id = ?
       ORDER BY ch.created_at ASC`,
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete case (Admin only - soft delete recommended)
// @route   DELETE /api/cases/:id
// @access  Private/Admin
exports.deleteCase = async (req, res) => {
  try {
    // In production, implement soft delete instead
    const [result] = await db.query(
      'UPDATE cases SET status = "closed" WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Case deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
// @desc    Get cases initiated by current user
// @route   GET /api/cases/my-cases
// @access  Private
exports.getMyCases = async (req, res) => {
  try {
    const [cases] = await db.query(
      `SELECT c.*, 
              d.name as current_department_name,
              d.code as current_department_code
       FROM cases c
       LEFT JOIN departments d ON c.current_department_id = d.id
       WHERE c.initiated_by = ?
       ORDER BY c.created_at DESC`,
      [req.user.id]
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

// @desc    Get system activity log
// @route   GET /api/activity-log
// @access  Private/Admin
exports.getActivityLog = async (req, res) => {
  try {
    const { action_type, user_id } = req.query;
    
    let query = `
      SELECT ch.*,
             u.name as action_by_name,
             c.case_number,
             c.title as case_title,
             fd.name as from_department_name,
             td.name as to_department_name
      FROM case_history ch
      LEFT JOIN users u ON ch.action_by = u.id
      LEFT JOIN cases c ON ch.case_id = c.id
      LEFT JOIN departments fd ON ch.from_department_id = fd.id
      LEFT JOIN departments td ON ch.to_department_id = td.id
      WHERE 1=1
    `;
    
    const params = [];

    if (action_type) {
      query += ' AND ch.action_type = ?';
      params.push(action_type);
    }

    if (user_id) {
      query += ' AND ch.action_by = ?';
      params.push(user_id);
    }

    query += ' ORDER BY ch.created_at DESC LIMIT 100';

    const [activities] = await db.query(query, params);

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get overdue/pending cases
// @route   GET /api/cases/overdue
// @access  Private
exports.getOverdueCases = async (req, res) => {
  try {
    // Get cases that are pending or in_progress for more than 3 days
    const [cases] = await db.query(
      `SELECT c.*, 
              d.name as current_department_name,
              DATEDIFF(NOW(), c.created_at) as days_pending
       FROM cases c
       LEFT JOIN departments d ON c.current_department_id = d.id
       WHERE c.status IN ('pending', 'in_progress')
         AND DATEDIFF(NOW(), c.created_at) >= 3
         AND (c.current_department_id = ? OR ? = 'admin')
       ORDER BY c.priority DESC, c.created_at ASC
       LIMIT 10`,
      [req.user.department_id, req.user.role]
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
// module.exports = {
//   getCases,
//   getCase,
//   createCase,
//   updateCase,
//   deleteCase,
//   forwardCase,
//   addComment,
//   updateStatus,
//   getCaseHistory,
//   getMyCases,
//   getOverdueCases,
//   getActivityLog
// };
