const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Timesheet = sequelize.define('Timesheet', {
  name: { type: DataTypes.STRING },
  company: { type: DataTypes.STRING },
  punchIn: { type: DataTypes.DATE },
  punchOut: { type: DataTypes.DATE },
  totalHours: { type: DataTypes.FLOAT },
  date: { type: DataTypes.DATEONLY }
}, { timestamps: true });

module.exports = Timesheet;
