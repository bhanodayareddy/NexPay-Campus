import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const registerParent = async (req, res) => {
  try {
    const { full_name, phone, email, password } = req.body;

    if (!full_name || !phone || !password) {
      return res.status(400).json({
        message: "Full name, phone and password are required"
      });
    }

    const existingParent = await pool.query(
      "SELECT * FROM parents WHERE phone = $1 OR email = $2",
      [phone, email || null]
    );

    if (existingParent.rows.length > 0) {
      return res.status(400).json({
        message: "Parent already exists"
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO parents (full_name, phone, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, phone, email, created_at`,
      [full_name, phone, email || null, password_hash]
    );

    return res.status(201).json({
      message: "Parent registered successfully",
      parent: result.rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

export const loginParent = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        message: "Phone and password are required"
      });
    }

    const result = await pool.query(
      "SELECT * FROM parents WHERE phone = $1",
      [phone]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    const parent = result.rows[0];

    const isMatch = await bcrypt.compare(password, parent.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { parentId: parent.id, phone: parent.phone },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      parent: {
        id: parent.id,
        full_name: parent.full_name,
        phone: parent.phone,
        email: parent.email
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};