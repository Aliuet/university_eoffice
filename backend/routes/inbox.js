const express = require('express');
const router = express.Router();
const { getInbox, getOutbox } = require('../controllers/inboxController');
const { protect } = require('../middleware/auth');

router.use(protect);

// Default route
router.get('/', (req, res) => {
    return res.status(404).json({ 
        success: false, 
        message: 'Use /inbox/inbox or /inbox/outbox instead' 
    });
});

router.get('/inbox', getInbox);
router.get('/outbox', getOutbox);

module.exports = router;