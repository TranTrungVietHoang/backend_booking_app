const express = require('express');
const router = express.Router();
// Đảm bảo bạn đang import middleware từ đúng file
const { protect, authorize } = require('../middleware/authMiddleware'); 
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

// @desc    Bệnh nhân tạo một lịch hẹn mới
// @route   POST /api/appointments
// @access  Private (Chỉ dành cho bệnh nhân)
router.post('/', protect, authorize('patient'), async (req, res) => {
  try {
    // Gán ID của bệnh nhân (lấy từ token) vào body của request
    req.body.patient = req.user.id;

    // Tạo lịch hẹn mới, trạng thái 'Pending' sẽ được tự động gán bởi model
    const appointment = await Appointment.create(req.body);

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    console.error('Error creating appointment:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: 'Lỗi máy chủ khi tạo lịch hẹn.' });
  }
});

// @desc    Admin hoặc Bệnh nhân lấy danh sách lịch hẹn của họ
// @route   GET /api/appointments
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query;
    const { status } = req.query;

    // Nếu người dùng là admin, họ có thể xem tất cả lịch hẹn (có thể lọc)
    if (req.user.role === 'admin') {
      const filter = status ? { status } : {};
      query = Appointment.find(filter);
    } 
    // Nếu người dùng là bệnh nhân, họ chỉ xem được lịch hẹn của chính họ
    else {
      const filter = status ? { patient: req.user.id, status } : { patient: req.user.id };
      query = Appointment.find(filter);
    }

    // Dùng `populate` để lấy thông tin chi tiết thay vì chỉ có ID
    const appointments = await query
      .populate('patient', 'name email')
      .populate('doctor', 'name specialty')
      .sort({ createdAt: -1 }); // Sắp xếp lịch hẹn mới nhất lên đầu

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ khi lấy danh sách lịch hẹn.' });
  }
});

// @desc    Admin cập nhật trạng thái của một lịch hẹn (Duyệt hoặc Từ chối)
// @route   PUT /api/appointments/:id
// @access  Private (Chỉ dành cho admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Trạng thái cập nhật không hợp lệ.' });
    }

    // 1. DÙNG POPULATE ĐỂ LẤY THÊM THÔNG TIN BÁC SĨ TỪ LỊCH HẸN
    const appointment = await Appointment.findById(req.params.id)
                                         .populate('doctor', 'name'); // Lấy trường 'name' của bác sĩ

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy lịch hẹn.' });
    }
    
    // Cập nhật trạng thái và lưu lại
    appointment.status = status;
    await appointment.save();
    
    // --- BẮT ĐẦU LOGIC LƯU VÀ GỬI THÔNG BÁO CHI TIẾT ---
    const patientId = appointment.patient.toString();
    
    // 2. TẠO NỘI DUNG THÔNG BÁO CHI TIẾT HƠN
    const doctorName = appointment.doctor.name;
    // Định dạng lại ngày hẹn cho dễ đọc (ví dụ: 26/10/2025)
    const appointmentDate = new Date(appointment.appointmentDate).toLocaleDateString('vi-VN');
    let notificationMessage = '';
    
    if (status === 'Approved') {
      notificationMessage = `Lịch hẹn của bạn với BS. ${doctorName} vào ngày ${appointmentDate} đã được duyệt.`;
    } else if (status === 'Rejected') {
      notificationMessage = `Lịch hẹn của bạn với BS. ${doctorName} vào ngày ${appointmentDate} đã bị từ chối. Vui lòng đặt lại.`;
    }

    // 3. Lưu thông báo vào cơ sở dữ liệu (với nội dung mới)
    if (notificationMessage) {
      await Notification.create({
        user: patientId,
        message: notificationMessage,
      });
      console.log(`✅ Detailed notification saved to DB for user ${patientId}`);
    }
    
    // 4. Gửi thông báo real-time nếu người dùng online
    const io = req.app.get('socketio');
    const getUser = req.app.get('getUser');
    const receiver = getUser(patientId);

    if (receiver) {
      io.to(receiver.socketId).emit('getNotification', {
        message: notificationMessage,
      });
      console.log(`🚀 Real-time notification sent to user ${patientId}`);
    } else {
      console.log(`User ${patientId} is offline. Notification is stored in DB.`);
    }
    // --- KẾT THÚC PHẦN GỬI THÔNG BÁO ---

    // Dùng .populate() để trả về dữ liệu đầy đủ cho client admin
    const updatedAppointment = await Appointment.findById(appointment._id)
                                                .populate('patient', 'name email')
                                                .populate('doctor', 'name specialty');

    res.status(200).json({ success: true, data: updatedAppointment });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ khi cập nhật lịch hẹn.' });
  }
});

module.exports = router;
