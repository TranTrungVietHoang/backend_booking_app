const express = require('express');
const { register, login, getUserProfile } = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);module.exports = router;

// === THÊM ROUTE MỚI Ở ĐÂY ===
// @route   GET /api/auth/me
// @desc    Lấy thông tin người dùng hiện tại
// @access  Private (Cần token)
router.get('/me', protect, getUserProfile); // Thêm dòng này

module.exports = router;