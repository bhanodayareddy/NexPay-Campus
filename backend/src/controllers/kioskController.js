import pool from "../config/db.js";

export const getKioskByDeviceCode = async (req, res) => {
  try {
    const { device_code } = req.params;

    if (!device_code) {
      return res.status(400).json({
        message: "device_code is required",
      });
    }

    const result = await pool.query(
      `SELECT 
          k.id AS kiosk_id,
          k.kiosk_name,
          k.device_code,
          k.location,
          k.is_active AS kiosk_active,
          c.id AS canteen_id,
          c.canteen_name,
          c.is_active AS canteen_active,
          col.id AS college_id,
          col.college_name
       FROM kiosks k
       JOIN canteens c ON k.canteen_id = c.id
       JOIN colleges col ON k.college_id = col.id
       WHERE k.device_code = $1`,
      [device_code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Kiosk not found",
      });
    }

    return res.status(200).json({
      message: "Kiosk fetched successfully",
      kiosk: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};