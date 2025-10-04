const Student = require('../models/Student');

// Controller: take required fields from req.body and store in DB (no validation)
async function createStudent(req, res) {
  try {
    const { name, email, admissionNumber, semester, department, image, embeddings, metadata } = req.body;
    const student = new Student({
      name,
      email,
      admissionNumber,
      semester,
      department,
      image,
      embeddings,
      metadata,
    });
    await student.save();
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

module.exports = {
  createStudent,
};
