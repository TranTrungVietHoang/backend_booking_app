// routes/doctors.js
const express = require('express');
const { getDoctors } = require('../controllers/doctorsController');

const router = express.Router();

// Route để lấy danh sách bác sĩ
router.route('/').get(getDoctors);

module.exports = router;
