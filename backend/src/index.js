const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const { pool, initDB } = require('./db');

// Tambah ini sementara
pool.query('SELECT current_database(), inet_server_addr(), inet_server_port()').then(r => {
  console.log('🔍 Connected to:', r.rows[0]);
});

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

// ─── Auth Middleware ──────────────────────────────────────────────────────────
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token tidak ditemukan' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau sudah expired' });
  }
};

// ─── Auth Routes ──────────────────────────────────────────────────────────────

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Semua field harus diisi' });
  if (password.length < 6)
    return res.status(400).json({ message: 'Password minimal 6 karakter' });

  try {
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.rows.length > 0)
      return res.status(409).json({ message: 'Email sudah terdaftar' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, hashedPassword]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email dan password harus diisi' });

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Email atau password salah' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/auth/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.user.id]);
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Label Routes ─────────────────────────────────────────────────────────────

// GET /api/labels
app.get('/api/labels', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM labels WHERE user_id = $1 ORDER BY created_at ASC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/labels
app.post('/api/labels', authenticate, async (req, res) => {
  const { name, color } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: 'Nama label tidak boleh kosong' });

  try {
    const result = await pool.query(
      'INSERT INTO labels (user_id, name, color) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, name.trim(), color || '#6B7280']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Label dengan nama ini sudah ada' });
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/labels/:id
app.delete('/api/labels/:id', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM labels WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Label tidak ditemukan' });
    res.json({ message: 'Label berhasil dihapus' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Todo Routes ──────────────────────────────────────────────────────────────

// GET /api/todos?filter=all|active|completed&label_id=1
app.get('/api/todos', authenticate, async (req, res) => {
  const { filter = 'all', label_id } = req.query;

  let query = `
    SELECT t.*, l.name as label_name, l.color as label_color
    FROM todos t
    LEFT JOIN labels l ON t.label_id = l.id
    WHERE t.user_id = $1
  `;
  const params = [req.user.id];
  let paramIdx = 2;

  if (filter === 'active') { query += ` AND t.completed = FALSE`; }
  else if (filter === 'completed') { query += ` AND t.completed = TRUE`; }

  if (label_id) {
    query += ` AND t.label_id = $${paramIdx}`;
    params.push(label_id);
    paramIdx++;
  }

  query += ' ORDER BY t.created_at DESC';


  try {
const result = await pool.query(query, params);
res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/todos
app.post('/api/todos', authenticate, async (req, res) => {
  const { title, label_id } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Judul todo tidak boleh kosong' });

  try {
    const result = await pool.query(
      `INSERT INTO todos (user_id, title, label_id) VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, title.trim(), label_id || null]
    );
    // Join label info
    const todo = result.rows[0];
    if (todo.label_id) {
      const label = await pool.query('SELECT name, color FROM labels WHERE id = $1', [todo.label_id]);
      if (label.rows[0]) {
        todo.label_name = label.rows[0].name;
        todo.label_color = label.rows[0].color;
      }
    }
    res.status(201).json(todo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/todos/:id
app.put('/api/todos/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const { title, completed, label_id } = req.body;

  try {
    const check = await pool.query('SELECT id FROM todos WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (check.rows.length === 0) return res.status(404).json({ message: 'Todo tidak ditemukan' });

    const result = await pool.query(
      `UPDATE todos
       SET title = COALESCE($1, title),
           completed = COALESCE($2, completed),
           label_id = CASE WHEN $3::boolean THEN $4::integer ELSE label_id END,
           updated_at = NOW()
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [
        title ?? null,
        completed ?? null,
        label_id !== undefined,
        label_id !== undefined ? (label_id || null) : null,
        id,
        req.user.id,
      ]
    );

    const todo = result.rows[0];
    if (todo.label_id) {
      const label = await pool.query('SELECT name, color FROM labels WHERE id = $1', [todo.label_id]);
      if (label.rows[0]) {
        todo.label_name = label.rows[0].name;
        todo.label_color = label.rows[0].color;
      }
    }
    res.json(todo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/todos/:id
app.delete('/api/todos/:id', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Todo tidak ditemukan' });
    res.json({ message: 'Todo berhasil dihapus' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/todos (hapus semua completed)
app.delete('/api/todos', authenticate, async (req, res) => {
  try {
    await pool.query('DELETE FROM todos WHERE user_id = $1 AND completed = TRUE', [req.user.id]);
    res.json({ message: 'Todo selesai berhasil dihapus semua' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Start ────────────────────────────────────────────────────────────────────
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  });
});