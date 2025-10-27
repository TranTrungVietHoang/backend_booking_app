// controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Kiểm tra xem email đã tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, msg: 'Email đã được sử dụng.' });
    }

    // Tạo user (mật khẩu sẽ được tự động mã hóa bởi middleware trong User model)
    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    sendTokenResponse(user, 201, res); // Thay status code thành 201 (Created)
  } catch (error) {
    console.error(error);
    // Cung cấp thông báo lỗi rõ ràng hơn
    res.status(400).json({ success: false, msg: 'Không thể tạo người dùng. Vui lòng kiểm tra lại thông tin.' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, msg: 'Vui lòng cung cấp email và mật khẩu' });
    }

    // Check for user và lấy cả trường password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, msg: 'Email hoặc mật khẩu không đúng' });
    }

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, msg: 'Email hoặc mật khẩu không đúng' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, msg: 'Lỗi máy chủ' });
  }
};

// === THÊM HÀM MỚI Ở ĐÂY ===
// @desc    Lấy thông tin người dùng hiện tại
// @route   GET /api/auth/me
// @access  Private
exports.getUserProfile = async (req, res, next) => {
  try {
    // Middleware `protect` đã tìm và gắn user vào req.user
    // Chúng ta không cần lấy password nên không cần .select('+password')
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, msg: 'Không tìm thấy người dùng' });
    }

    res.status(200).json({
      success: true,
      data: user, // Trả về toàn bộ thông tin người dùng
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, msg: 'Lỗi máy chủ' });
  }
};



// Hàm helper để tạo và gửi token về cho client
const sendTokenResponse = (user, statusCode, res) => {
  // Tạo token
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

  res.status(statusCode).json({
    success: true,
    token,
  });
};


