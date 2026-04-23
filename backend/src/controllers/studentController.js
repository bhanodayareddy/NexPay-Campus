import bcrypt from "bcryptjs";
import pool from "../config/db.js";

export const createStudent = async (req, res) => {
  try {
    const {
      full_name,
      student_unique_id,
      parent_phone,
      secret_code,
      parent_id,
      college_name,
      campus_name,
    } = req.body;

    console.log("CREATE STUDENT BODY:", req.body);

    if (!full_name || !secret_code || !parent_id || !college_name || !campus_name) {
      return res.status(400).json({
        message:
          "full_name, secret_code, parent_id, college_name and campus_name are required",
      });
    }

    if (!student_unique_id && !parent_phone) {
      return res.status(400).json({
        message: "Either student_unique_id or parent_phone is required",
      });
    }

    if (!/^\d{6}$/.test(String(secret_code))) {
      return res.status(400).json({
        message: "Secret code must be exactly 6 digits",
      });
    }

    if (student_unique_id) {
      const existingStudent = await pool.query(
        "SELECT * FROM students WHERE student_unique_id = $1",
        [student_unique_id]
      );

      if (existingStudent.rows.length > 0) {
        return res.status(400).json({
          message: "Student ID already exists",
        });
      }
    }

    const parentCheck = await pool.query(
      "SELECT id FROM parents WHERE id = $1",
      [parent_id]
    );

    if (parentCheck.rows.length === 0) {
      return res.status(400).json({
        message: "Parent not found for given parent_id",
      });
    }

    const hashedCode = await bcrypt.hash(secret_code, 10);

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const studentResult = await client.query(
        `
        INSERT INTO students (
          full_name,
          student_unique_id,
          parent_phone,
          parent_id,
          secret_code_hash,
          college_name,
          campus_name,
          is_active
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
        RETURNING *
        `,
        [
          full_name,
          student_unique_id || null,
          parent_phone || null,
          parent_id,
          hashedCode,
          college_name,
          campus_name,
        ]
      );

      const student = studentResult.rows[0];

      await client.query(
        `
        INSERT INTO wallets (student_id, current_balance)
        VALUES ($1, $2)
        `,
        [student.id, 0]
      );

      await client.query("COMMIT");

      return res.status(201).json({
        message: "Student created successfully",
        student,
      });
    } catch (dbError) {
      await client.query("ROLLBACK");
      console.log("STUDENT INSERT DB ERROR:", dbError.message);
      return res.status(500).json({
        message: "Database error while creating student",
        error: dbError.message,
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.log("CREATE STUDENT ERROR:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getStudentByParentId = async (req, res) => {
  try {
    const { parent_id } = req.params;

    const result = await pool.query(
      `
      SELECT s.*, w.current_balance
      FROM students s
      LEFT JOIN wallets w ON s.id = w.student_id
      WHERE s.parent_id = $1
      ORDER BY s.id DESC
      LIMIT 1
      `,
      [parent_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "No student found for this parent",
      });
    }

    return res.status(200).json({
      student: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const updateStudentSecretCode = async (req, res) => {
  try {
    const { student_unique_id } = req.params;
    const { new_secret_code } = req.body;

    if (!new_secret_code || !/^\d{6}$/.test(new_secret_code)) {
      return res.status(400).json({
        message: "Secret code must be exactly 6 digits",
      });
    }

    const hashedCode = await bcrypt.hash(new_secret_code, 10);

    const result = await pool.query(
      `
      UPDATE students
      SET secret_code_hash = $1
      WHERE student_unique_id = $2 OR parent_phone = $2
      RETURNING *
      `,
      [hashedCode, student_unique_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    return res.status(200).json({
      message: "Secret code updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getStudentOrderHistory = async (req, res) => {
  try {
    const { student_unique_id } = req.params;

    const studentResult = await pool.query(
      `
      SELECT id, full_name, student_unique_id, parent_phone, college_name, campus_name
      FROM students
      WHERE student_unique_id = $1 OR parent_phone = $1
      `,
      [student_unique_id]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const student = studentResult.rows[0];

    const ordersResult = await pool.query(
      `
      SELECT 
        o.id,
        o.token_number,
        o.total_amount,
        o.order_status,
        o.payment_status,
        o.created_at,
        c.canteen_name,
        json_agg(
          json_build_object(
            'item_name', m.item_name,
            'quantity', oi.quantity,
            'unit_price', oi.unit_price,
            'total_price', oi.total_price
          )
        ) AS items
      FROM orders o
      JOIN canteens c ON o.canteen_id = c.id
      JOIN order_items oi ON o.id = oi.order_id
      JOIN menu_items m ON oi.menu_item_id = m.id
      WHERE o.student_id = $1
      GROUP BY o.id, c.canteen_name
      ORDER BY o.created_at DESC
      `,
      [student.id]
    );

    return res.status(200).json({
      student,
      orders: ordersResult.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};