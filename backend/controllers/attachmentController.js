const db = require('../config/database');
const fs = require('fs').promises;
const path = require('path');

// @desc    Upload attachment
// @route   POST /api/cases/:id/attachments
// @access  Private
exports.uploadAttachment = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    await connection.beginTransaction();

    const caseId = req.params.id;
    const { filename, path: filePath, mimetype, size } = req.file;

    // Insert attachment record
    const [result] = await connection.query(
      'INSERT INTO attachments (case_id, uploaded_by, file_name, file_path, file_type, file_size) VALUES (?, ?, ?, ?, ?, ?)',
      [caseId, req.user.id, filename, filePath, mimetype, size]
    );

    // Create history record
    await connection.query(
      `INSERT INTO case_history (case_id, action_by, action_type, comment)
       VALUES (?, ?, 'attachment', ?)`,
      [caseId, req.user.id, `Uploaded file: ${filename}`]
    );

    await connection.commit();

    const [attachments] = await db.query(
      `SELECT a.*, u.name as uploaded_by_name
       FROM attachments a
       LEFT JOIN users u ON a.uploaded_by = u.id
       WHERE a.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: attachments[0]
    });
  } catch (error) {
    await connection.rollback();
    
    // Delete uploaded file if database operation fails
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// @desc    Get case attachments
// @route   GET /api/cases/:id/attachments
// @access  Private
exports.getAttachments = async (req, res) => {
  try {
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
      count: attachments.length,
      data: attachments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Download attachment
// @route   GET /api/attachments/:id/download
// @access  Private
exports.downloadAttachment = async (req, res) => {
  try {
    const [attachments] = await db.query(
      'SELECT * FROM attachments WHERE id = ?',
      [req.params.id]
    );

    if (attachments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Attachment not found'
      });
    }

    const attachment = attachments[0];
    const filePath = path.resolve(attachment.file_path);

    res.download(filePath, attachment.file_name);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};