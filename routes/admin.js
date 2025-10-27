const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware'); // Đảm bảo đường dẫn đúng
const Appointment = require('../models/Appointment');
const User = require('../models/User');

//==============================================================================
// ROUTE LẤY TẤT CẢ LỊCH HẸN CHO ADMIN
//==============================================================================
// @desc    Admin lấy tất cả lịch hẹn (hỗ trợ lọc và phân trang)
// @route   GET /api/admin/appointments
// @access  Private (Chỉ dành cho Admin)
router.get(
  '/appointments',
  protect,
  authorize('admin'),
  async (req, res) => {
    try {
      // Lấy các tham số từ query string, với giá trị mặc định cho phân trang
      const { status, page = 1, limit = 10 } = req.query;

      // 1. Xây dựng bộ lọc (filter object)
      const filter = {};
      if (status) {
        // Chỉ lọc nếu status là một trong các giá trị hợp lệ
        const validStatuses = ['Pending', 'Approved', 'Rejected'];
        if (validStatuses.includes(status)) {
          filter.status = status;
        }
      }

      // 2. Thực hiện truy vấn có phân trang và populate
      const appointments = await Appointment.find(filter)
        .populate('patient', 'name email') // Lấy thông tin bệnh nhân
        .populate('doctor', 'name specialty') // Lấy thông tin bác sĩ
        .sort({ createdAt: -1 }) // Sắp xếp lịch hẹn mới nhất lên đầu
        .limit(limit * 1) // Giới hạn số lượng kết quả trên mỗi trang
        .skip((page - 1) * limit) // Bỏ qua các bản ghi của các trang trước đó
        .exec();

      // 3. Lấy tổng số lượng bản ghi (trước khi phân trang) để tính toán tổng số trang
      const count = await Appointment.countDocuments(filter);

      // 4. Trả về kết quả cho client
      res.status(200).json({
        success: true,
        count: appointments.length, // Số lượng bản ghi trên trang hiện tại
        pagination: {
          totalPages: Math.ceil(count / limit),
          currentPage: parseInt(page),
          totalRecords: count,
        },
        data: appointments,
      });
    } catch (error) {
      console.error('Error fetching all appointments for admin:', error);
      res.status(500).json({ success: false, error: 'Lỗi máy chủ' });
    }
  }
);


//==============================================================================
// ROUTE LẤY TẤT CẢ BỆNH NHÂN CHO ADMIN
//==============================================================================
// @desc    Admin lấy danh sách tất cả bệnh nhân
// @route   GET /api/admin/users
// @access  Private (Chỉ dành cho Admin)
router.get(
  '/users',
  protect,
  authorize('admin'),
  async (req, res) => {
    try {
      // Tìm tất cả người dùng có vai trò là 'patient'
      // Sắp xếp theo ngày tạo mới nhất và không trả về mật khẩu
      const users = await User.find({ role: 'patient' })
        .sort({ createdAt: -1 })
        .select('-password');

      res.status(200).json({
        success: true,
        count: users.length,
        data: users,
      });
    } catch (error) {
      console.error('Error fetching patient list for admin:', error);
      res.status(500).json({ success: false, error: 'Lỗi máy chủ khi lấy danh sách bệnh nhân' });
    }
  }
);


module.exports = router;
