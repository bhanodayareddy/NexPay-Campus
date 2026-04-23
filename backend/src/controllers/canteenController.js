import pool from "../config/db.js";

export const addCanteen = async (req, res) => {
  try {
    const {
      college_id,
      canteen_name,
      manager_name,
      manager_phone,
      login_email,
      password_hash,
    } = req.body;

    if (!college_id || !canteen_name) {
      return res.status(400).json({
        message: "college_id and canteen_name are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO canteens
       (college_id, canteen_name, manager_name, manager_phone, login_email, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        college_id,
        canteen_name,
        manager_name || null,
        manager_phone || null,
        login_email || null,
        password_hash || null,
      ]
    );

    return res.status(201).json({
      message: "Canteen added successfully",
      canteen: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getCanteensByCollege = async (req, res) => {
  try {
    const { college_id } = req.query;

    if (!college_id) {
      return res.status(400).json({
        message: "college_id is required",
      });
    }

    const result = await pool.query(
      `SELECT * FROM canteens
       WHERE college_id = $1 AND is_active = TRUE
       ORDER BY created_at DESC`,
      [college_id]
    );

    return res.status(200).json({
      message: "Canteens fetched successfully",
      canteens: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};