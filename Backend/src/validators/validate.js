module.exports = (schema) => (req, res, next) => {
  if (!schema) return next();
  const options = { abortEarly: false, allowUnknown: true, stripUnknown: true };
  const { error, value } = schema.validate(req.method === 'GET' ? req.query : req.body, options);
  if (error) {
    return res.status(400).json({
      message: 'Validation error',
      details: error.details.map((d) => d.message),
    });
  }
  if (req.method === 'GET') req.query = value; else req.validatedBody = value;
  next();
};
