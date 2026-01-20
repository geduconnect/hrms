import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

export const generatePayslip = async(req, res) => {
    const employee_id = req.employee.id;
    const { month } = req.query;

    const [
        [emp]
    ] = await pool.query(
        `SELECT first_name, last_name, monthly_salary FROM employees WHERE id=?`, [employee_id]
    );

    const fileName = `payslip_${employee_id}_${month}.pdf`;
    const filePath = path.join("uploads/payslips", fileName);

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(fs.createWriteStream(filePath));

    doc.fontSize(18).text("Salary Slip", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text(`Employee: ${emp.first_name} ${emp.last_name}`);
    doc.text(`Month: ${month}`);
    doc.text(`Monthly Salary: ₹${emp.monthly_salary}`);
    doc.moveDown();

    doc.fontSize(14).text(`Net Salary: ₹${emp.monthly_salary}`);
    doc.end();

    res.json({ file: `/uploads/payslips/${fileName}` });
};