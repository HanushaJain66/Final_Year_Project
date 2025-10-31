const { Router } = require('express');
const studentRoutes = require('./students');

const router = Router();

router.use('/students', studentRoutes);

module.exports = router;
