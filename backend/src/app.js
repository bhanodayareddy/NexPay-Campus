import express from "express";
import cors from "cors";

import parentRoutes from "./routes/parentRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import collegeRoutes from "./routes/collegeRoutes.js";
import canteenRoutes from "./routes/canteenRoutes.js";
import kioskRoutes from "./routes/kioskRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("NexPay backend is running");
});

app.use("/api/parents", parentRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/canteens", canteenRoutes);
app.use("/api/kiosks", kioskRoutes);

export default app;