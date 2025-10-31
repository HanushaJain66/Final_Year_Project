const Joi = require('joi');

const imageSchema = Joi.object({
  url: Joi.string().optional(),
  contentType: Joi.string().optional(),
  data: Joi.string().optional(),
}).optional();

const base = {
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  admissionNumber: Joi.string()
    .pattern(/^U\d{2}CS\d{3}$/)
    .required()
    .messages({
      'string.pattern.base': 'Admission number must be in format UXXCSXXX where X are numbers (e.g., U21CS045)'
    }),
  semester: Joi.number().integer().min(1).max(12).required(),
  department: Joi.string().optional(),
  image: imageSchema,
  embeddings: Joi.array().items(Joi.number()).optional(),
  metadata: Joi.object().optional()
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
