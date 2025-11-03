const Joi = require('joi');

const imageSchema = Joi.object({
  url: Joi.string().optional(),
  contentType: Joi.string().optional(),
  data: Joi.string().optional(),
}).optional();

const base = {
  name: Joi.string().optional(),
  email: Joi.string().optional(),
  admissionNumber: Joi.string().optional(),
  semester: Joi.number().optional(),
  department: Joi.string().optional(),
  image: imageSchema,
  embeddings: Joi.array().items(Joi.number()).optional(),
  metadata: Joi.object().optional()
};

const createStudentSchema = Joi.object(base);

// Schema for face-only registration with minimal validation
const createStudentFaceSchema = Joi.object({
  embeddings: Joi.array().items(Joi.number()).optional(),
  image: imageSchema,
  metadata: Joi.object().optional()
});

// Schema for face verification with minimal validation
const verifyFaceSchema = Joi.object({
  embeddings: Joi.array().items(Joi.number()).optional()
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
