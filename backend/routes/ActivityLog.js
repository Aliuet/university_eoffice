const express = require('express');
const router = express.Router();
const { getActivityLog } = require('../controllers/caseController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getActivityLog);

module.exports = router;