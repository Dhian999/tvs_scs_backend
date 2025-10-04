const express = require('express');
const router = express.Router();
const multer = require('multer');

const upload = multer({ dest: 'uploads/' });
const {
  createTimesheet,
  createBatch,
  getTimesheets,
  updateTimesheet,
  deleteTimesheet,
  uploadCSV,
  exportData
} = require('../controllers/timeSheetController');

router.post('/', createTimesheet);
router.post('/batch', createBatch);
router.get('/', getTimesheets);
router.put('/:id', updateTimesheet);
router.delete('/:id', deleteTimesheet);

router.post('/upload', upload.single('file'), uploadCSV);
router.get('/export', exportData);

module.exports = router;
