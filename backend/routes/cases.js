const express = require('express');
const router = express.Router();
const {
  getCases,
  getCase,
  createCase,
  updateCase,
  deleteCase,
  forwardCase,
  addComment,
  updateStatus,
  getCaseHistory,
  getMyCases,
  getOverdueCases
} = require('../controllers/caseController');
const { protect, authorize, authorizeDepartment } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getCases)
  .post(createCase);
router.get('/my-cases', protect, getCases); //

router.route('/:id')
  .get(getCase)
  .put(authorizeDepartment, updateCase)
  .delete(authorize('admin'), deleteCase);

router.post('/:id/forward', authorizeDepartment, forwardCase);
router.post('/:id/comment', authorizeDepartment, addComment);
router.patch('/:id/status', authorizeDepartment, updateStatus);
router.get('/:id/history', getCaseHistory);

router.get('/overdue', protect, getOverdueCases);

module.exports = router;