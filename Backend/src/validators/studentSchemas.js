const Joi = require('joi');

const imageSchema = Joi.object({
  url: Joi.string().uri().optional(),
  contentType: Joi.string().optional(),
  // If sending base64, it can go into data as string which backend can convert if needed.
  data: Joi.string().base64().optional(),
}).optional();

const base = {
  name: Joi.string().min(1).max(100).required(),
  email: Joi.string().email().required(),
  admissionNumber: Joi.string().min(1).max(50).required(),
  semester: Joi.number().integer().min(1).max(12).required(),
  department: Joi.string().max(100).optional(),
  image: imageSchema,
  embeddings: Joi.array().items(Joi.number()).min(1).optional(),
  metadata: Joi.object().pattern(/.*/, Joi.string()).optional(),
};

const createStudentSchema = Joi.object(base);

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

module.exports = { createStudentSchema, updateStudentSchema };
