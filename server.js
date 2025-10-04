require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { connectDB } = require('./config/db');
const cors = require('cors');
console.log("into server");
const timesheetRoutes = require('./routes/timeSheetRoutes');

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use('/timesheets', timesheetRoutes);

connectDB();
const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=>console.log(` Server running on port ${PORT}`));
