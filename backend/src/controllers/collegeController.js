import pool from "../config/db.js";

export const addCollege = async (req, res) => {
  try {
    const { college_name, college_code, location } = req.body;

    if (!college_name || !college_code) {
      return res.status(400).json({
        message: "college_name and college_code are required",
      });
    }

    const existing = await pool.query(
      `SELECT * FROM colleges WHERE college_code = $1`,
      [college_code]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: "College code already exists",
      });
    }

    const result = await pool.query(
      `INSERT INTO colleges (college_name, college_code, location)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [college_name, college_code, location || null]
    );

    return res.status(201).json({
      message: "College added successfully",
      college: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getColleges = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM colleges
       WHERE is_active = TRUE
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      message: "Colleges fetched successfully",
      colleges: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};