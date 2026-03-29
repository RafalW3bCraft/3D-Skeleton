import { Router } from "express";
import { pool } from "../lib/db.js";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any).user) {
    return res.status(401).json({ error: "Not authenticated." });
  }
  next();
}

router.post("/", requireAuth, async (req, res) => {
  const { orderId, items, shipping, subtotal, shippingCost, total } = req.body as {
    orderId: string;
    items: any[];
    shipping: Record<string, string>;
    subtotal: number;
    shippingCost: number;
    total: number;
  };

  const userId = (req.session as any).user?.id;

  if (!orderId || !items?.length || !shipping) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO tenbin_orders (order_id, user_id, items, shipping, subtotal, shipping_cost, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, order_id, status, created_at`,
      [orderId, userId, JSON.stringify(items), JSON.stringify(shipping), subtotal, shippingCost, total]
    );
    return res.status(201).json({ order: result.rows[0] });
  } catch (err) {
    console.error("Save order error:", err);
    return res.status(500).json({ error: "Failed to save order." });
  }
});

router.get("/", requireAuth, async (req, res) => {
  const userId = (req.session as any).user?.id;
  try {
    const result = await pool.query(
      `SELECT id, order_id, items, shipping, subtotal, shipping_cost, total, status, created_at
       FROM tenbin_orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
      [userId]
    );
    return res.json({ orders: result.rows });
  } catch (err) {
    console.error("Fetch orders error:", err);
    return res.status(500).json({ error: "Failed to fetch orders." });
  }
});

router.get("/:orderId", async (req, res) => {
  const { orderId } = req.params;
  try {
    const result = await pool.query(
      `SELECT id, order_id, items, shipping, subtotal, shipping_cost, total, status, created_at
       FROM tenbin_orders WHERE order_id = $1`,
      [orderId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found." });
    }
    return res.json({ order: result.rows[0] });
  } catch (err) {
    console.error("Fetch order error:", err);
    return res.status(500).json({ error: "Failed to fetch order." });
  }
});

export default router;
