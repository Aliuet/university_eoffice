const express = require('express');
const router = express.Router();
const {
  uploadAttachment,
  getAttachments,
  downloadAttachment
} = require('../controllers/attachmentController');
const { protect, authorizeDepartment } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/cases/:id/attachments', authorizeDepartment, upload.single('file'), uploadAttachment);
router.get('/cases/:id/attachments', getAttachments);
router.get('/attachments/:id/download', downloadAttachment);

module.exports = router;