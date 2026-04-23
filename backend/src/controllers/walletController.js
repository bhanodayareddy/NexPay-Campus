import pool from "../config/db.js";

export const topUpWallet = async (req, res) => {
  try {
    const { parent_id, student_id, amount } = req.body;

    if (!parent_id || !student_id || !amount) {
      return res.status(400).json({
        message: "parent_id, student_id and amount are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const walletResult = await client.query(
        "SELECT * FROM wallets WHERE student_id = $1",
        [student_id]
      );

      if (walletResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          message: "Wallet not found",
        });
      }

      const wallet = walletResult.rows[0];
      const balance_before = Number(wallet.current_balance);
      const balance_after = balance_before + Number(amount);

      const topupResult = await client.query(
        `INSERT INTO topups (parent_id, student_id, amount, payment_method, payment_status)
         VALUES ($1, $2, $3, 'MANUAL', 'SUCCESS')
         RETURNING *`,
        [parent_id, student_id, amount]
      );

      await client.query(
        `UPDATE wallets
         SET current_balance = $1, updated_at = NOW()
         WHERE student_id = $2`,
        [balance_after, student_id]
      );

      await client.query(
        `INSERT INTO wallet_ledger
         (student_id, wallet_id, entry_type, amount, balance_before, balance_after, reference_id, note)
         VALUES ($1, $2, 'TOPUP', $3, $4, $5, $6, $7)`,
        [
          student_id,
          wallet.id,
          amount,
          balance_before,
          balance_after,
          topupResult.rows[0].id,
          "Parent wallet top-up",
        ]
      );

      await client.query("COMMIT");

      return res.status(200).json({
        message: "Wallet topped up successfully",
        topup: topupResult.rows[0],
        balance_before,
        balance_after,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getWalletLedger = async (req, res) => {
  try {
    const { student_id } = req.params;

    const result = await pool.query(
      `SELECT wl.*, s.full_name AS student_name
       FROM wallet_ledger wl
       JOIN students s ON wl.student_id = s.id
       WHERE wl.student_id = $1
       ORDER BY wl.created_at DESC`,
      [student_id]
    );

    return res.status(200).json({
      message: "Wallet ledger fetched successfully",
      ledger: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getStudentWalletByUniqueId = async (req, res) => {
  try {
    const { student_unique_id } = req.params;

    const studentResult = await pool.query(
      `SELECT s.id, s.full_name, s.student_unique_id, s.parent_phone, s.college_name, s.campus_name, w.current_balance
       FROM students s
       JOIN wallets w ON s.id = w.student_id
       WHERE s.student_unique_id = $1 OR s.parent_phone = $1`,
      [student_unique_id]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const student = studentResult.rows[0];

    const ledgerResult = await pool.query(
      `SELECT wl.*
       FROM wallet_ledger wl
       WHERE wl.student_id = $1
       ORDER BY wl.created_at DESC`,
      [student.id]
    );

    return res.status(200).json({
      message: "Student wallet fetched successfully",
      student,
      ledger: ledgerResult.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const topUpWalletByStudentUniqueId = async (req, res) => {
  try {
    const { student_unique_id, amount } = req.body;

    if (!student_unique_id || !amount) {
      return res.status(400).json({
        message: "student_unique_id and amount are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    const studentResult = await pool.query(
      `SELECT s.id, s.parent_id
       FROM students s
       WHERE s.student_unique_id = $1 OR s.parent_phone = $1`,
      [student_unique_id]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const student = studentResult.rows[0];
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const walletResult = await client.query(
        `SELECT * FROM wallets WHERE student_id = $1`,
        [student.id]
      );

      if (walletResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          message: "Wallet not found",
        });
      }

      const wallet = walletResult.rows[0];
      const balance_before = Number(wallet.current_balance);
      const balance_after = balance_before + Number(amount);

      const topupResult = await client.query(
        `INSERT INTO topups (parent_id, student_id, amount, payment_method, payment_status)
         VALUES ($1, $2, $3, 'MANUAL', 'SUCCESS')
         RETURNING *`,
        [student.parent_id, student.id, amount]
      );

      await client.query(
        `UPDATE wallets
         SET current_balance = $1, updated_at = NOW()
         WHERE student_id = $2`,
        [balance_after, student.id]
      );

      await client.query(
        `INSERT INTO wallet_ledger
         (student_id, wallet_id, entry_type, amount, balance_before, balance_after, reference_id, note)
         VALUES ($1, $2, 'TOPUP', $3, $4, $5, $6, $7)`,
        [
          student.id,
          wallet.id,
          amount,
          balance_before,
          balance_after,
          topupResult.rows[0].id,
          "Parent wallet top-up by student ID or parent phone",
        ]
      );

      await client.query("COMMIT");

      return res.status(200).json({
        message: "Wallet topped up successfully",
        balance_before,
        balance_after,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};