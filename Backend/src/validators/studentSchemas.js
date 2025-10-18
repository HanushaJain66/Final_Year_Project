const Joi = require('joi');

const imageSchema = Joi.object({
  url: Joi.string().uri().optional(),
  contentType: Joi.string().valid('image/jpeg', 'image/png', 'image/webp').optional(),
  data: Joi.string().base64().optional(),
}).optional();

const base = {
  name: Joi.string().min(2).max(100).pattern(/^[a-zA-Z\s]+$/).required().messages({
    'string.pattern.base': 'Name must contain only letters and spaces',
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name must not exceed 100 characters'
  }),
  email: Joi.string().email().max(255).required().messages({
    'string.email': 'Please provide a valid email address',
    'string.max': 'Email must not exceed 255 characters'
  }),
  admissionNumber: Joi.string().min(3).max(50).pattern(/^[A-Z0-9]+$/).required().messages({
    'string.pattern.base': 'Admission number must contain only uppercase letters and numbers',
    'string.min': 'Admission number must be at least 3 characters long',
    'string.max': 'Admission number must not exceed 50 characters'
  }),
  semester: Joi.number().integer().min(1).max(12).required().messages({
    'number.min': 'Semester must be between 1 and 12',
    'number.max': 'Semester must be between 1 and 12'
  }),
  department: Joi.string().max(100).pattern(/^[a-zA-Z\s&]+$/).optional().messages({
    'string.pattern.base': 'Department must contain only letters, spaces, and & symbol',
    'string.max': 'Department must not exceed 100 characters'
  }),
  image: imageSchema,
  embeddings: Joi.array().items(Joi.number().precision(6)).length(128).optional().messages({
    'array.length': 'Embeddings must be exactly 128 numbers',
    'number.precision': 'Embedding values must have maximum 6 decimal places'
  }),
  metadata: Joi.object().pattern(/.*/, Joi.string().max(500)).optional().messages({
    'object.pattern': 'Metadata values must be strings with maximum 500 characters'
  }),
};

const createStudentSchema = Joi.object(base);

// Schema for face-only registration: allow embeddings (required) and optional image/metadata
const createStudentFaceSchema = Joi.object({
  embeddings: Joi.array().items(Joi.number().precision(6)).length(128).required().messages({
    'array.length': 'Embeddings must be exactly 128 numbers',
    'number.precision': 'Embedding values must have maximum 6 decimal places'
  }),
  image: imageSchema,
  metadata: Joi.object().pattern(/.*/, Joi.string().max(500)).optional().messages({
    'object.pattern': 'Metadata values must be strings with maximum 500 characters'
  }),
});

// Schema for face verification
const verifyFaceSchema = Joi.object({
  embeddings: Joi.array().items(Joi.number().precision(6)).length(128).required().messages({
    'array.length': 'Embeddings must be exactly 128 numbers',
    'number.precision': 'Embedding values must have maximum 6 decimal places'
  }),
});

const updateStudentSchema = Joi.object({
  name: base.name.optional(),
  email: base.email.optional(),
  admissionNumber: base.admissionNumber.optional(),
  semester: base.semester.optional(),
  department: base.department,
  image: base.image,
  embeddings: base.embeddings,
  metadata: base.metadata,
}).min(1);

module.exports = { createStudentSchema, updateStudentSchema, createStudentFaceSchema, verifyFaceSchema };
