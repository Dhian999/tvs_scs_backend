const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.MYSQL_URI || 'mysql://root:root@localhost:3306/tvs_scs',
  { logging: false }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('Database connected');
  } catch (e) {
    console.error('DB connection error:', e);
  }
};

module.exports = { sequelize, connectDB };
