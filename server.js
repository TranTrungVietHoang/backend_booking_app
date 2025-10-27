const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const http = require('http'); // Import module http của Node.js
const { Server } = require("socket.io"); // Import class Server từ socket.io

const connectDB = require('./config/db');

// Nạp file cấu hình môi trường
dotenv.config({ path: './.env' });

// Kết nối đến cơ sở dữ liệu MongoDB
connectDB();

// Import các file routes
const auth = require('./routes/auth');
const doctors = require('./routes/doctors');
const admin = require('./routes/admin');
const appointments = require('./routes/appointments');
const notifications = require('./routes/notifications');
// Thêm route cho specialties nếu bạn đã tạo
// const specialties = require('./routes/specialties');

const app = express();

// --- Cấu hình Middleware ---
// Body parser - để Express có thể đọc req.body dưới dạng JSON
app.use(express.json());

// Enable CORS - cho phép client (Flutter app) gọi được API từ domain khác
app.use(cors());

// Phục vụ các file tĩnh (ví dụ: ảnh upload) từ thư mục 'public'
app.use('/public', express.static(path.join(__dirname, 'public')));


// --- Gắn các Routes vào ứng dụng ---
app.use('/api/auth', auth);
app.use('/api/doctors', doctors);
app.use('/api/admin', admin);
app.use('/api/appointments', appointments);
app.use('/api/notifications', notifications);
// app.use('/api/specialties', specialties);


// --- Khởi tạo HTTP Server và Socket.IO Server ---
const PORT = process.env.PORT || 5000;
const httpServer = http.createServer(app); // Tạo một HTTP server từ app Express
const io = new Server(httpServer, { // Gắn Socket.IO vào HTTP server
  cors: {
    origin: "*", // Cho phép tất cả các nguồn kết nối, hoặc chỉ định nguồn của bạn
    methods: ["GET", "POST"]
  }
});


// --- Quản lý kết nối Socket.IO ---
// Mảng này sẽ lưu thông tin của các user đang online để gửi thông báo
// [{ userId: "some_user_id", socketId: "some_socket_id" }]
let onlineUsers = [];

const addUser = (userId, socketId) => {
  // Chỉ thêm nếu user chưa tồn tại trong mảng
  !onlineUsers.some((user) => user.userId === userId) &&
    onlineUsers.push({ userId, socketId });
};

const removeUser = (socketId) => {
  onlineUsers = onlineUsers.filter((user) => user.socketId !== socketId);
};

const getUser = (userId) => {
  return onlineUsers.find((user) => user.userId === userId);
};

// Lắng nghe sự kiện 'connection' khi có một client kết nối tới
io.on('connection', (socket) => {
  console.log(`🔌 A user connected: ${socket.id}`);

  // 1. Lắng nghe sự kiện 'addUser' từ client
  // Client sẽ gửi sự kiện này ngay sau khi kết nối thành công, kèm theo ID của họ
  socket.on('addUser', (userId) => {
    addUser(userId, socket.id);
    console.log('🧑‍💻 Online users:', onlineUsers);
  });

  // 2. Lắng nghe sự kiện 'disconnect' khi client ngắt kết nối
  socket.on('disconnect', () => {
    console.log(`🔌 A user disconnected: ${socket.id}`);
    removeUser(socket.id);
    console.log('🧑‍💻 Online users:', onlineUsers);
  });
});

// Gắn `io` và `getUser` vào đối tượng `app` để có thể truy cập từ các file route
// Ví dụ: trong `appointments.js`, có thể dùng `req.app.get('socketio')`
app.set('socketio', io);
app.set('getUser', getUser);


// --- Chạy Server ---
const server = httpServer.listen(PORT, () => {
  console.log(`🚀 Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Xử lý các lỗi Promise không được bắt (unhandled promise rejections)
process.on('unhandledRejection', (err, promise) => {
  console.error(`❌ Unhandled Rejection Error: ${err.message}`);
  // Đóng server một cách an toàn và thoát tiến trình
  server.close(() => process.exit(1));
});
