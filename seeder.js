const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Nạp biến môi trường
dotenv.config({ path: './.env' });

// Nạp models
const Doctor = require('./models/Doctor');
const User = require('./models/User'); // <--- THÊM DÒNG NÀY

// Kết nối DB
mongoose.connect(process.env.MONGO_URI);

// Đọc file JSON
const doctors = JSON.parse(
  fs.readFileSync(`${__dirname}/_data/doctors.json`, 'utf-8')
);
const users = JSON.parse( // <-- Thêm đoạn này
  fs.readFileSync(`${__dirname}/_data/users.json`, 'utf-8')
);

// Import vào DB
const importData = async () => {
  try {
    await Doctor.create(doctors);
    await User.create(users); // <-- Thêm dòng này
    console.log('Dữ liệu đã được import...');
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

// Xóa dữ liệu
const deleteData = async () => {
  try {
    await Doctor.deleteMany();
    await User.deleteMany(); // <-- Thêm dòng này
    console.log('Dữ liệu đã được xóa...');
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

// Chạy lệnh từ terminal
if (process.argv[2] === '-i') { // Nếu gõ 'node seeder -i'
  importData();
} else if (process.argv[2] === '-d') { // Nếu gõ 'node seeder -d'
  deleteData();
}
