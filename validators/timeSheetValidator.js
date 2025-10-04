const Joi = require('joi');

const timesheetSchema = Joi.object({
  name: Joi.string().required(),
  company: Joi.string().required(),
  punchIn: Joi.date().required(),
  punchOut: Joi.date().required(),
  totalHours: Joi.number().required(),
  date: Joi.date().required(),
});

module.exports = timesheetSchema;
