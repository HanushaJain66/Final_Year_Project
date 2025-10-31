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

// Calculate Euclidean distance between two embeddings
function calculateDistance(embedding1, embedding2) {
  if (embedding1.length !== embedding2.length) {
    throw new Error('Embeddings must have the same length');
  }
  
  let sum = 0;
  for (let i = 0; i < embedding1.length; i++) {
    sum += Math.pow(embedding1[i] - embedding2[i], 2);
  }
  return Math.sqrt(sum);
}

// Verify face against all registered students
async function verifyFace(req, res) {
  try {
    const { embeddings } = req.body;
    
    if (!embeddings || !Array.isArray(embeddings) || embeddings.length !== 128) {
      return res.status(400).json({ 
        message: 'Invalid embeddings. Must be an array of 128 numbers.' 
      });
    }

    // Get all students with embeddings
    const students = await Student.find({ 
      embeddings: { $exists: true, $ne: null } 
    }).select('name email admissionNumber semester department embeddings');

    if (students.length === 0) {
      return res.status(404).json({ 
        message: 'No registered students found with face data.' 
      });
    }

    let bestMatch = null;
    let minDistance = Infinity;
    const threshold = 0.6; // FaceNet threshold for verification

    // Compare with each student's embeddings
    for (const student of students) {
      if (student.embeddings && student.embeddings.length === 128) {
        const distance = calculateDistance(embeddings, student.embeddings);
        
        if (distance < minDistance) {
          minDistance = distance;
          bestMatch = {
            student: {
              _id: student._id,
              name: student.name,
              email: student.email,
              admissionNumber: student.admissionNumber,
              semester: student.semester,
              department: student.department
            },
            distance: distance,
            isMatch: distance <= threshold
          };
        }
      }
    }

    if (!bestMatch) {
      return res.status(404).json({ 
        message: 'No valid embeddings found for comparison.' 
      });
    }

    res.json({
      success: true,
      match: bestMatch.isMatch,
      distance: bestMatch.distance,
      threshold: threshold,
      student: bestMatch.student,
      message: bestMatch.isMatch 
        ? `Face verified as ${bestMatch.student.name}` 
        : 'No matching face found'
    });

  } catch (err) {
    console.error('Verification error:', err);
    res.status(500).json({ message: 'Verification failed: ' + err.message });
  }
}

// Get all students (for admin purposes)
async function getAllStudents(req, res) {
  console.log("Student embeddings data api called");
  try {
    const { page = 1, limit = 10, q = '', includeEmbeddings = false } = req.query;
    const skip = (page - 1) * limit;
    
    let query = {};
    if (q) {
      query = {
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { email: { $regex: q, $options: 'i' } },
          { admissionNumber: { $regex: q, $options: 'i' } }
        ]
      };
    }

    const students = await Student.find(query)
      .select(includeEmbeddings ? '+embeddings' : '-embeddings') // Include embeddings only when requested
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Student.countDocuments(query);

    res.json({
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createStudent,
  verifyFace,
  getAllStudents,
};
