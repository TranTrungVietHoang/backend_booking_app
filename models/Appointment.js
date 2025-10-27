const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  // Tham chiếu đến người đặt lịch (bệnh nhân)
  patient: {
    type: mongoose.Schema.ObjectId,
    ref: 'User', // 'User' là tên model người dùng của bạn
    required: true,
  },

  // Tham chiếu đến bác sĩ được chọn
  doctor: {
    type: mongoose.Schema.ObjectId,
    ref: 'Doctor', // 'Doctor' là tên model bác sĩ của bạn
    required: true,
  },

  // Ngày hẹn
  appointmentDate: {
    type: Date,
    required: [true, 'Vui lòng chọn ngày hẹn'],
  },

  // Giờ hẹn (lưu dưới dạng chuỗi như "09:00", "14:30")
  appointmentTime: {
    type: String,
    required: [true, 'Vui lòng chọn giờ hẹn'],
  },

  // Lý do khám bệnh
  reason: {
    type: String,
    required: [true, 'Vui lòng nhập lý do khám'],
  },

  // === PHẦN QUAN TRỌNG NHẤT CHO YÊU CẦU CỦA BẠN ===
  status: {
    type: String,
    // Chỉ cho phép các giá trị này trong trường status
    enum: ['Pending', 'Approved', 'Rejected', 'Completed'],
    // Tự động đặt giá trị là 'Pending' khi một lịch hẹn mới được tạo
    default: 'Pending',
  },
  // --------------------------------------------------

  // Ngày tạo lịch hẹn, được tự động thêm vào
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Xuất model để có thể sử dụng ở các file khác
module.exports = mongoose.model('Appointment', AppointmentSchema);
