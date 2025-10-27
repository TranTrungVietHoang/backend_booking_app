// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  role: {
    type: String,
    enum: ['patient', 'admin'],
    default: 'patient',
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false, // Quan trọng: Không trả về mật khẩu khi truy vấn
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// THÊM ĐOẠN NÀY: Middleware để mã hóa mật khẩu trước khi lưu
UserSchema.pre('save', async function(next) {
  // Chỉ chạy hàm này nếu mật khẩu đã được thay đổi (hoặc là mới)
  if (!this.isModified('password')) {
    return next();
  }

  // Mã hóa mật khẩu
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('User', UserSchema);
