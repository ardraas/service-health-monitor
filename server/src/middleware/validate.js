const { body, validationResult } = require('express-validator');

exports.monitorRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('url')
  .isURL({ protocols: ['http', 'https'], require_protocol: true })
  .withMessage('Valid URL with http(s) is required'),
  body('intervalMinutes').optional().isInt({ min: 1, max: 60 }).withMessage('Interval must be 1-60'),
];

exports.handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};