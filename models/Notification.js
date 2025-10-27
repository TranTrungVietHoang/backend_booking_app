const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  // Người nhận thông báo (tham chiếu đến User model)
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  // Nội dung thông báo
  message: {
    type: String,
    required: [true, 'Vui lòng nhập nội dung thông báo.'],
  },
  // Trạng thái đã đọc hay chưa
  isRead: {
    type: Boolean,
    default: false,
  },
  // Ngày tạo, tự động được gán
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Notification', NotificationSchema);
