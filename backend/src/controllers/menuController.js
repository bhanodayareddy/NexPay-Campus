import pool from "../config/db.js";

export const addMenuItem = async (req, res) => {
  try {
    const { item_name, price, category, stock_qty, canteen_id } = req.body;

    if (!item_name || !price || !canteen_id) {
      return res.status(400).json({
        message: "item_name, price and canteen_id are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO menu_items (item_name, price, category, stock_qty, canteen_id, is_available)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING *`,
      [item_name, price, category || null, stock_qty || 0, canteen_id]
    );

    return res.status(201).json({
      message: "Menu item added successfully",
      item: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getMenuByCanteen = async (req, res) => {
  try {
    const { canteen_id } = req.query;

    if (!canteen_id) {
      return res.status(400).json({
        message: "canteen_id is required",
      });
    }

    const result = await pool.query(
      `SELECT * FROM menu_items
       WHERE canteen_id = $1 AND is_available = TRUE
       ORDER BY created_at DESC`,
      [canteen_id]
    );

    return res.status(200).json({
      message: "Menu fetched successfully",
      items: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};