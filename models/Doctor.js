// models/Doctor.js
const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Vui lòng nhập tên bác sĩ'],
  },
  specialty: {
    type: String,
    required: [true, 'Vui lòng nhập chuyên khoa'],
    // Ví dụ về các chuyên khoa, bạn có thể mở rộng
    enum: ['Tim mạch', 'Nhi', 'Da liễu', 'Tiêu hóa', 'Sản phụ khoa', 'Tai mũi họng']
  },
  imageUrl: {
    type: String,
    default: 'no-photo.jpg' // Ảnh mặc định nếu không có
  },
  description: {
    type: String,
    default: 'Bác sĩ có nhiều năm kinh nghiệm...'
  },
  // Bạn có thể thêm các trường khác như: kinh nghiệm, bệnh viện, đánh giá...
});

module.exports = mongoose.model('Doctor', DoctorSchema);
