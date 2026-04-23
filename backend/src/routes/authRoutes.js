const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email_or_phone, password } = req.body;

    if (!email_or_phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/phone and password are required",
      });
    }

    const loginValue = email_or_phone.trim().toLowerCase();
    const cleanPassword = password.trim();

    const parentResult = await pool.query(
      `
      SELECT id, full_name, email, phone, password_hash
      FROM parents
      WHERE email = $1 OR phone = $1
      LIMIT 1
      `,
      [loginValue]
    );

    if (parentResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const parent = parentResult.rows[0];

    const isMatch = await bcrypt.compare(cleanPassword, parent.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const studentResult = await pool.query(
      `
      SELECT id, student_name, college_name, campus_name, student_unique_id
      FROM students
      WHERE parent_id = $1
      ORDER BY id ASC
      LIMIT 1
      `,
      [parent.id]
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        parent: {
          id: parent.id,
          full_name: parent.full_name,
          email: parent.email,
          phone: parent.phone,
        },
        student: studentResult.rows[0] || null,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to login",
    });
  }
});

module.exports = router;