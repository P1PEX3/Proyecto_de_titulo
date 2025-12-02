const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, "outfly.db");
const db = new sqlite3.Database(dbPath);

app.use(cors());
app.use(express.json());

// Helper to run SELECT returning all rows
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

// Helper to run single row
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

// Simple healthcheck
app.get("/api/health", async (req, res) => {
  try {
    const row = await get("SELECT COUNT(*) as count FROM products");
    res.json({ ok: true, products: row.count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "DB error" });
  }
});

// GET /api/products?q=&gender=
app.get("/api/products", async (req, res) => {
  const { q = "", gender = "all" } = req.query;
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  if (q) {
    const pattern = `%${q.toLowerCase()}%`;
    sql += " AND (LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(category) LIKE ?)";
    params.push(pattern, pattern, pattern);
  }

  if (gender && gender !== "all") {
    sql += ' AND (gender = ? OR gender = "unisex")';
    params.push(gender);
  }

  try {
    const rows = await all(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// GET /api/products/:id  -> product + store
app.get("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "id inválido" });

  try {
    const product = await get(
      `SELECT p.*, s.name as storeName, s.rating as storeRating, s.reviews as storeReviews
       FROM products p
       LEFT JOIN stores s ON p.storeId = s.id
       WHERE p.id = ?`,
      [id]
    );
    if (!product) return res.status(404).json({ error: "Producto no encontrado" });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// GET /api/price-history/:id  -> historial de un producto
app.get("/api/price-history/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "id inválido" });

  try {
    const rows = await all(
      `SELECT ph.date, ph.price, s.id as storeId, s.name as storeName
       FROM price_history ph
       JOIN stores s ON ph.store_id = s.id
       WHERE ph.product_id = ?
       ORDER BY ph.date DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// Simple user register/login using same SQLite DB (opcional para tesis)
app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña requeridos" });
  }
  const sql = "INSERT INTO users (email, password) VALUES (?, ?)";
  db.run(sql, [email, password], function (err) {
    if (err) {
      if (err.message && err.message.includes("UNIQUE")) {
        return res.status(409).json({ error: "El usuario ya existe" });
      }
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    return res.status(201).json({ id: this.lastID, email });
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña requeridos" });
  }
  db.get(
    "SELECT id, email FROM users WHERE email = ? AND password = ?",
    [email, password],
    (err, row) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "DB error" });
      }
      if (!row) {
        return res.status(401).json({ error: "Credenciales inválidas" });
      }
      return res.json(row);
    }
  );
});

app.listen(PORT, () => {
  console.log("Outfly API escuchando en puerto", PORT);
  console.log("Base de datos:", dbPath);
});