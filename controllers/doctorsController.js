// controllers/doctorsController.js
const Doctor = require('../models/Doctor');

// @desc    Lấy tất cả bác sĩ (có thể lọc theo chuyên khoa)
// @route   GET /api/doctors
// @route   GET /api/doctors?specialty=Tim%20mạch
// @access  Public
exports.getDoctors = async (req, res, next) => {
  try {
    let query;

    // Nếu có query parameter 'specialty' trên URL
    if (req.query.specialty) {
      query = Doctor.find({ specialty: req.query.specialty });
    } else {
      // Nếu không, lấy tất cả bác sĩ
      query = Doctor.find();
    }

    const doctors = await query;

    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: 'Lỗi máy chủ' });
  }
};
