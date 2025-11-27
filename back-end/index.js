// backend/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const API_PREFIX = '/api';

// helper
async function query(sql, params) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// ========== PRODUCTS ==========

// GET /api/products
app.get(`${API_PREFIX}/products`, async (req, res) => {
  try {
    const rows = await query('SELECT * FROM products ORDER BY created_at DESC', []);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// GET /api/products/:id
app.get(`${API_PREFIX}/products/:id`, async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await query('SELECT * FROM products WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching product by id:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST /api/products  (tambah produk baru)
app.post(`${API_PREFIX}/products`, async (req, res) => {
  const { name, category, price, image_url, description } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: 'Name dan price wajib diisi' });
  }

  try {
    const result = await query(
      `INSERT INTO products (name, category, price, image_url, description)
       VALUES (?, ?, ?, ?, ?)`,
      [name, category || null, price, image_url || null, description || null]
    );

    const inserted = await query('SELECT * FROM products WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json(inserted[0]);
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// PUT /api/products/:id  (edit produk)
app.put(`${API_PREFIX}/products/:id`, async (req, res) => {
  const { id } = req.params;
  const { name, category, price, image_url, description } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: 'Name dan price wajib diisi' });
  }

  try {
    const existing = await query('SELECT * FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await query(
      `UPDATE products
       SET name = ?, category = ?, price = ?, image_url = ?, description = ?
       WHERE id = ?`,
      [name, category || null, price, image_url || null, description || null, id]
    );

    const updated = await query('SELECT * FROM products WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// DELETE /api/products/:id  (hapus produk)
app.delete(`${API_PREFIX}/products/:id`, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM products WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// ========== CART ==========

// GET /api/cart
app.get(`${API_PREFIX}/cart`, async (req, res) => {
  try {
    const rows = await query(
      `SELECT c.id, c.product_id, c.quantity,
              p.name, p.price, p.image_url, p.category
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       ORDER BY c.created_at DESC`,
      []
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST /api/cart  { productId, quantity }
app.post(`${API_PREFIX}/cart`, async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) {
    return res.status(400).json({ message: 'productId is required' });
  }
  try {
    const existing = await query(
      'SELECT id, quantity FROM cart_items WHERE product_id = ?',
      [productId]
    );

    if (existing.length > 0) {
      const item = existing[0];
      await query(
        'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
        [quantity, item.id]
      );
    } else {
      await query(
        'INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)',
        [productId, quantity]
      );
    }

    const rows = await query(
      `SELECT c.id, c.product_id, c.quantity,
              p.name, p.price, p.image_url, p.category
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       ORDER BY c.created_at DESC`,
      []
    );
    res.status(201).json(rows);
  } catch (err) {
    console.error('Error adding to cart:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// DELETE /api/cart/:id
app.delete(`${API_PREFIX}/cart/:id`, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM cart_items WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    console.error('Error deleting cart item:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// ========== WISHLIST ==========

// GET /api/wishlist
app.get(`${API_PREFIX}/wishlist`, async (req, res) => {
  try {
    const rows = await query(
      `SELECT w.id, w.product_id,
              p.name, p.price, p.image_url, p.category
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       ORDER BY w.created_at DESC`,
      []
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching wishlist:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST /api/wishlist  { productId }
app.post(`${API_PREFIX}/wishlist`, async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    return res.status(400).json({ message: 'productId is required' });
  }
  try {
    const existing = await query(
      'SELECT id FROM wishlist_items WHERE product_id = ?',
      [productId]
    );
    if (existing.length === 0) {
      await query(
        'INSERT INTO wishlist_items (product_id) VALUES (?)',
        [productId]
      );
    }
    const rows = await query(
      `SELECT w.id, w.product_id,
              p.name, p.price, p.image_url, p.category
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       ORDER BY w.created_at DESC`,
      []
    );
    res.status(201).json(rows);
  } catch (err) {
    console.error('Error adding to wishlist:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// DELETE /api/wishlist/:id
app.delete(`${API_PREFIX}/wishlist/:id`, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM wishlist_items WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    console.error('Error deleting wishlist item:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
