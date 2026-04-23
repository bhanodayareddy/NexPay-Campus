import bcrypt from "bcryptjs";
import pool from "../config/db.js";

export const createOrder = async (req, res) => {
  try {
    const { student_unique_id, secret_code, items, canteen_id } = req.body;

    if (
      !student_unique_id ||
      !secret_code ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !canteen_id
    ) {
      return res.status(400).json({
        message: "Student ID or parent phone, secret code, items and canteen_id are required",
      });
    }

    if (String(secret_code).length !== 6) {
      return res.status(400).json({
        message: "Secret code must be 6 digits",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const studentResult = await client.query(
        `SELECT * FROM students
         WHERE (student_unique_id = $1 OR parent_phone = $1)
           AND is_active = TRUE`,
        [student_unique_id]
      );

      if (studentResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          message: "Student not found",
        });
      }

      const student = studentResult.rows[0];

      const isMatch = await bcrypt.compare(secret_code, student.secret_code_hash);

      if (!isMatch) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Invalid secret code",
        });
      }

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

      let totalAmount = 0;
      const enrichedItems = [];

      for (const item of items) {
        const { menu_item_id, quantity } = item;

        if (!menu_item_id || !quantity || Number(quantity) <= 0) {
          await client.query("ROLLBACK");
          return res.status(400).json({
            message: "Each item must have valid menu_item_id and quantity",
          });
        }

        const menuResult = await client.query(
          `SELECT * FROM menu_items
           WHERE id = $1 AND is_available = TRUE AND canteen_id = $2`,
          [menu_item_id, canteen_id]
        );

        if (menuResult.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(404).json({
            message: `Menu item not found or unavailable in this canteen: ${menu_item_id}`,
          });
        }

        const menuItem = menuResult.rows[0];
        const unit_price = Number(menuItem.price);
        const total_price = unit_price * Number(quantity);

        totalAmount += total_price;

        enrichedItems.push({
          menu_item_id,
          quantity: Number(quantity),
          unit_price,
          total_price,
        });
      }

      const currentBalance = Number(wallet.current_balance);

      if (currentBalance < totalAmount) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Insufficient wallet balance",
        });
      }

      const today = new Date().toISOString().split("T")[0];

      const spendLogResult = await client.query(
        `SELECT * FROM daily_spend_logs WHERE student_id = $1 AND spend_date = $2`,
        [student.id, today]
      );

      const todaySpent =
        spendLogResult.rows.length > 0
          ? Number(spendLogResult.rows[0].amount_spent)
          : 0;

      const dailyLimit = Number(student.daily_limit || 0);

      if (dailyLimit > 0 && todaySpent + totalAmount > dailyLimit) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Daily spending limit exceeded",
        });
      }

      const tokenResult = await client.query(
        `SELECT COALESCE(MAX(token_number), 0) + 1 AS next_token
         FROM orders
         WHERE canteen_id = $1`,
        [canteen_id]
      );

      const tokenNumber = Number(tokenResult.rows[0].next_token);

      const orderResult = await client.query(
        `INSERT INTO orders (student_id, total_amount, order_status, token_number, payment_status, canteen_id)
         VALUES ($1, $2, 'PLACED', $3, 'PAID', $4)
         RETURNING *`,
        [student.id, totalAmount, tokenNumber, canteen_id]
      );

      const order = orderResult.rows[0];

      for (const item of enrichedItems) {
        await client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price)
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.menu_item_id, item.quantity, item.unit_price, item.total_price]
        );
      }

      const balanceBefore = currentBalance;
      const balanceAfter = balanceBefore - totalAmount;

      await client.query(
        `UPDATE wallets
         SET current_balance = $1, updated_at = NOW()
         WHERE student_id = $2`,
        [balanceAfter, student.id]
      );

      await client.query(
        `INSERT INTO wallet_ledger
         (student_id, wallet_id, entry_type, amount, balance_before, balance_after, reference_id, note)
         VALUES ($1, $2, 'DEBIT', $3, $4, $5, $6, $7)`,
        [
          student.id,
          wallet.id,
          totalAmount,
          balanceBefore,
          balanceAfter,
          order.id,
          "Order payment deduction",
        ]
      );

      if (spendLogResult.rows.length > 0) {
        await client.query(
          `UPDATE daily_spend_logs
           SET amount_spent = $1
           WHERE student_id = $2 AND spend_date = $3`,
          [todaySpent + totalAmount, student.id, today]
        );
      } else {
        await client.query(
          `INSERT INTO daily_spend_logs (student_id, spend_date, amount_spent)
           VALUES ($1, $2, $3)`,
          [student.id, today, totalAmount]
        );
      }

      await client.query("COMMIT");

      return res.status(201).json({
        message: "Order placed successfully",
        order_id: order.id,
        token_number: tokenNumber,
        total_amount: totalAmount,
        balance_after: balanceAfter,
        canteen_id,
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

export const getLiveOrders = async (req, res) => {
  try {
    const { canteen_id } = req.query;

    if (!canteen_id) {
      return res.status(400).json({
        message: "canteen_id is required",
      });
    }

    const result = await pool.query(
      `SELECT 
          o.id,
          o.token_number,
          o.total_amount,
          o.order_status,
          o.payment_status,
          o.created_at,
          o.canteen_id,
          s.full_name AS student_name,
          s.student_unique_id,
          json_agg(
            json_build_object(
              'item_name', m.item_name,
              'quantity', oi.quantity
            )
          ) AS items
       FROM orders o
       JOIN students s ON o.student_id = s.id
       JOIN order_items oi ON o.id = oi.order_id
       JOIN menu_items m ON oi.menu_item_id = m.id
       WHERE o.order_status IN ('PLACED', 'PREPARING', 'READY')
         AND o.canteen_id = $1
       GROUP BY o.id, s.full_name, s.student_unique_id
       ORDER BY o.created_at DESC`,
      [canteen_id]
    );

    return res.status(200).json({
      message: "Live orders fetched successfully",
      orders: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { order_id } = req.params;
    const { order_status } = req.body;

    if (!order_status) {
      return res.status(400).json({
        message: "order_status is required",
      });
    }

    const allowedStatuses = ["PLACED", "PREPARING", "READY", "CANCELLED"];

    if (!allowedStatuses.includes(order_status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const result = await pool.query(
      `UPDATE orders
       SET order_status = $1
       WHERE id = $2
       RETURNING *`,
      [order_status, order_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Order status updated successfully",
      order: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};