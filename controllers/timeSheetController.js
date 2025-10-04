const fs = require("fs");
const csv = require("csv-parser");
const ExcelJS = require("exceljs");
const { Parser } = require("json2csv");
const Timesheet = require("../models/TimeSheet");
const timesheetSchema = require("../validators/timeSheetValidator");

const createTimesheet = async (req, res) => {
  try {
    const { error, value } = timesheetSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const newTimesheet = await Timesheet.create(value);
    res.json({ success: true, data: newTimesheet });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createBatch = async (req, res) => {
  try {
    const timesheets = req.body.timesheets;
    let validItems = [];

    for (let r of timesheets) {
      const item = {
        name: r.name,
        company: r.company,
        punchIn: r.punchIn,
        punchOut: r.punchOut,
        totalHours: r.totalHours ? parseFloat(r.totalHours) : 0,
        date: r.date,
      };

      const { error } = timesheetSchema.validate(item);
      console.log("Validating item:", error, item);
      if (error) {
        return res.status(400).json({ error: `Invalid item: ${error.message}` });
      }

      validItems.push(item);
    }

    const created = await Timesheet.bulkCreate(validItems, { validate: true });
    console.log("All items validated successfully.");
    res.json({ success: true, data: created });
  } catch (err) {
    console.error("Batch create error:", err);
    res.status(500).json({ error: err.message });
  }
};


const getTimesheets = async (req, res) => {
  try {
    const { name, company, date } = req.query;

    let where = {};
    if (name) where.name = name;
    if (company) where.company = company;
    if (date) where.date = date;

    const timesheets = await Timesheet.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, data: timesheets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateTimesheet = async (req, res) => {
  try {
    const inputData = {
      name: req.body.name,
      company: req.body.company,
      punchIn: req.body.punchIn,
      punchOut: req.body.punchOut,
      totalHours: req.body.totalHours,
      date: req.body.date,
    };
    const { error, value } = timesheetSchema.validate(inputData);
    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const id = req.params.id;
    await Timesheet.update(value, { where: { id } });

    const updated = await Timesheet.findByPk(id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteTimesheet = async (req, res) => {
  try {
    const id = req.params.id;
    await Timesheet.destroy({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const uploadCSV = async (req, res) => {
  try {
    console.log("File received:", req.file);
    const filePath = req.file.path;
    const rows = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => {
        rows.push({
          name: data.name || data.Name,
          company: data.company || data.Company,
          punchIn: data.punchIn || null,
          punchOut: data.punchOut || null,
          totalHours: data.totalHours || null,
          date: data.date || null,
        });
      })
      .on("end", async () => {
        try {
          // await Timesheet.bulkCreate(rows);
          fs.unlinkSync(filePath);
          res.json({ success: true, rows,count: rows.length });
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const exportData = async (req, res) => {
  try {
    const { name, company, date, format } = req.query;

    let where = {};
    if (name) where.name = name;
    if (company) where.company = company;
    if (date) where.date = date;

    const data = await Timesheet.findAll({ where, raw: true });

    if (format && format === "excel") {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Timesheets");

      sheet.columns = [
        { header: "Name", key: "name", width: 20 },
        { header: "Company", key: "company", width: 25 },
        { header: "Punch In", key: "punchIn", width: 20 },
        { header: "Punch Out", key: "punchOut", width: 20 },
        { header: "Total Hours", key: "totalHours", width: 15 },
        { header: "Date", key: "date", width: 15 },
      ];

      sheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF4CAF50" }, 
        };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });

      data.forEach((row) => sheet.addRow(row));

      res.setHeader(
        "Content-Disposition",
        "attachment; filename=timesheets.xlsx"
      );
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      await workbook.xlsx.write(res);
      res.end();
    } else {
      const parser = new Parser({
        fields: ["name", "company", "punchIn", "punchOut", "totalHours", "date"],
      });
      const csvData = parser.parse(data);

      res.setHeader(
        "Content-Disposition",
        "attachment; filename=timesheets.csv"
      );
      res.setHeader("Content-Type", "text/csv");
      res.send(csvData);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createTimesheet,
  createBatch,
  getTimesheets,
  updateTimesheet,
  deleteTimesheet,
  uploadCSV,
  exportData,
};
