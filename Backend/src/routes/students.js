const { Router } = require('express');
const ctrl = require('../controllers/studentController');
const validate = require('../validators/validate');
const { createStudentSchema, verifyFaceSchema } = require('../validators/studentSchemas');

const router = Router();

// Student routes with validation
router.post('/', validate(createStudentSchema), ctrl.createStudent);
router.get('/', ctrl.getAllStudents);
router.post('/verify', validate(verifyFaceSchema), ctrl.verifyFace);

module.exports = router;
