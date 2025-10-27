const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Bảo vệ routes
exports.protect = async (req, res, next) => {
  let token;

  // Lấy token từ header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Nếu không có header 'authorization', thử lấy từ header 'x-auth-token' (như bạn đã dùng trước đây)
  else if (req.headers['x-auth-token']) {
    token = req.headers['x-auth-token'];
  }


  // Đảm bảo token tồn tại
  if (!token) {
    return res.status(401).json({ success: false, msg: 'Not authorized to access this route' });
  }

  try {
    // Xác thực token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id); // Gắn thông tin user vào request
    next();
  } catch (err) {
    return res.status(401).json({ success: false, msg: 'Not authorized to access this route' });
  }
};

// Cấp quyền truy cập cho các vai trò cụ thể
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, msg: `User role ${req.user.role} is not authorized to access this route` });
    }
    next();
  };
};
