const { Router } = require('express');
const ctrl = require('../controllers/studentController');
const validate = require('../validators/validate');
const { createStudentSchema } = require('../validators/studentSchemas');

const router = Router();

// Only POST /api/students
router.post('/', validate(createStudentSchema), ctrl.createStudent);

module.exports = router;
