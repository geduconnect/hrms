import fs from "fs";
import mammoth from "mammoth";
import pool from "../db.js";

export const uploadTemplate = async(req, res) => {
    const filePath = req.file.path;

    const result = await mammoth.convertToHtml({ path: filePath });
    const html = result.value;

    await pool.query(`UPDATE settings SET offer_template_html=? WHERE id=1`, [html]);

    res.json({ message: "Template uploaded successfully" });
};


export const generateFromTemplate = async(req, res) => {
    const { employee, salary, form } = req.body;

    const [
        [row]
    ] = await pool.query(`SELECT offer_template_html FROM settings WHERE id=1`);
    let template = row.offer_template_html;

    template = template
        .replace(/{{NAME}}/g, employee.name)
        .replace(/{{DESIGNATION}}/g, form.designation)
        .replace(/{{JOINING_DATE}}/g, form.joining_date)
        .replace(/{{LOCATION}}/g, form.location)
        .replace(/{{FIXED_SALARY}}/g, salary.fixed_salary)
        .replace(/{{VARIABLE_SALARY}}/g, salary.variable_salary)
        .replace(/{{CTC}}/g, Number(salary.fixed_salary) + Number(salary.variable_salary))
        .replace(/{{INCENTIVES}}/g, salary.incentives || "");

    res.json({ html: template });
};