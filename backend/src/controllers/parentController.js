import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const normalizePhone = (phone) => {
  return String(phone).replace(/\D/g, "");
};

export const registerParent = async (req, res) => {
  try {
    const { full_name, phone, email, password } = req.body;

    const cleanName = full_name?.trim();
    const cleanEmail = email?.trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);
    const cleanPassword = String(password || "");

    if (!cleanName || !cleanPhone || !cleanEmail || !cleanPassword) {
      return res.status(400).json({
        message: "All parent fields are required",
      });
    }

    if (cleanName.length < 3) {
      return res.status(400).json({
        message: "Parent name must be at least 3 characters",
      });
    }

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        message: "Phone number must be exactly 10 digits",
      });
    }

    if (cleanPassword.length < 4) {
      return res.status(400).json({
        message: "Password must be at least 4 characters",
      });
    }

    const existing = await pool.query(
      "SELECT * FROM parents WHERE email = $1 OR phone = $2",
      [cleanEmail, cleanPhone]
    );

    if (existing.rows.length > 0) {
      const sameEmail = existing.rows.find((row) => row.email === cleanEmail);
      const samePhone = existing.rows.find((row) => row.phone === cleanPhone);

      if (sameEmail) {
        return res.status(400).json({
          message: "Email already exists",
        });
      }

      if (samePhone) {
        return res.status(400).json({
          message: "Phone number already exists",
        });
      }
    }

    const password_hash = await bcrypt.hash(cleanPassword, 10);

    const result = await pool.query(
      `INSERT INTO parents (full_name, phone, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, phone, email, created_at`,
      [cleanName, cleanPhone, cleanEmail, password_hash]
    );

    return res.status(201).json({
      message: "Parent registered successfully",
      parent: result.rows[0],
    });
  } catch (error) {
    console.log("REGISTER PARENT ERROR:", error.message);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const registerParentWithStudent = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      parent_full_name,
      parent_phone,
      parent_email,
      parent_password,
      student_full_name,
      student_unique_id,
      secret_code,
      college_name,
      campus_name,
    } = req.body;

    const cleanParentName = parent_full_name?.trim();
    const cleanParentPhone = normalizePhone(parent_phone);
    const cleanParentEmail = parent_email?.trim().toLowerCase();
    const cleanParentPassword = String(parent_password || "");

    const cleanStudentName = student_full_name?.trim();
    const cleanStudentId = student_unique_id?.trim() || null;
    const cleanSecretCode = String(secret_code || "").trim();
    const cleanCollege = college_name?.trim();
    const cleanCampus = campus_name?.trim();

    if (
      !cleanParentName ||
      !cleanParentPhone ||
      !cleanParentEmail ||
      !cleanParentPassword ||
      !cleanStudentName ||
      !cleanSecretCode ||
      !cleanCollege ||
      !cleanCampus
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    if (cleanParentName.length < 3) {
      return res.status(400).json({
        message: "Parent name must be at least 3 characters",
      });
    }

    if (cleanStudentName.length < 3) {
      return res.status(400).json({
        message: "Student name must be at least 3 characters",
      });
    }

    if (!isValidEmail(cleanParentEmail)) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    if (!/^\d{10}$/.test(cleanParentPhone)) {
      return res.status(400).json({
        message: "Phone number must be exactly 10 digits",
      });
    }

    if (cleanParentPassword.length < 4) {
      return res.status(400).json({
        message: "Password must be at least 4 characters",
      });
    }

    if (!/^\d{6}$/.test(cleanSecretCode)) {
      return res.status(400).json({
        message: "Secret code must be exactly 6 digits",
      });
    }

    if (cleanStudentId && cleanStudentId.length < 3) {
      return res.status(400).json({
        message: "Student ID must be at least 3 characters if provided",
      });
    }

    if (cleanCollege.length < 2) {
      return res.status(400).json({
        message: "College name is too short",
      });
    }

    if (cleanCampus.length < 2) {
      return res.status(400).json({
        message: "Campus name is too short",
      });
    }

    await client.query("BEGIN");

    const existingParent = await client.query(
      `SELECT * FROM parents WHERE email = $1 OR phone = $2`,
      [cleanParentEmail, cleanParentPhone]
    );

    if (existingParent.rows.length > 0) {
      const sameEmail = existingParent.rows.find(
        (row) => row.email === cleanParentEmail
      );
      const samePhone = existingParent.rows.find(
        (row) => row.phone === cleanParentPhone
      );

      await client.query("ROLLBACK");

      if (sameEmail) {
        return res.status(400).json({
          message: "Email already exists",
        });
      }

      if (samePhone) {
        return res.status(400).json({
          message: "Phone number already exists",
        });
      }

      return res.status(400).json({
        message: "Parent already exists",
      });
    }

    if (cleanStudentId) {
      const existingStudent = await client.query(
        `SELECT * FROM students WHERE student_unique_id = $1`,
        [cleanStudentId]
      );

      if (existingStudent.rows.length > 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Student ID already exists",
        });
      }
    }

    const parentPasswordHash = await bcrypt.hash(cleanParentPassword, 10);

    const parentResult = await client.query(
      `INSERT INTO parents (full_name, phone, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, phone, email`,
      [
        cleanParentName,
        cleanParentPhone,
        cleanParentEmail,
        parentPasswordHash,
      ]
    );

    const parent = parentResult.rows[0];

    const secretCodeHash = await bcrypt.hash(cleanSecretCode, 10);

    const studentResult = await client.query(
      `INSERT INTO students (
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
      RETURNING *`,
      [
        cleanStudentName,
        cleanStudentId,
        cleanParentPhone,
        parent.id,
        secretCodeHash,
        cleanCollege,
        cleanCampus,
      ]
    );

    const student = studentResult.rows[0];

    const walletResult = await client.query(
      `INSERT INTO wallets (student_id, current_balance)
       VALUES ($1, $2)
       RETURNING *`,
      [student.id, 0]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Parent and student registered successfully",
      parent,
      student,
      wallet: walletResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.log("REGISTER WITH STUDENT ERROR FULL:", error);

    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
      detail: error.detail || null,
      code: error.code || null,
    });
  } finally {
    client.release();
  }
};

export const loginParent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const cleanEmail = email?.trim().toLowerCase();
    const cleanPassword = String(password || "");

    if (!cleanEmail || !cleanPassword) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    const result = await pool.query(
      "SELECT * FROM parents WHERE email = $1",
      [cleanEmail]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Parent not found",
      });
    }

    const parent = result.rows[0];

    const isMatch = await bcrypt.compare(cleanPassword, parent.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign({ parent_id: parent.id }, JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      message: "Login success",
      token,
      parent: {
        id: parent.id,
        full_name: parent.full_name,
        phone: parent.phone,
        email: parent.email,
      },
    });
  } catch (error) {
    console.log("LOGIN PARENT ERROR:", error.message);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};