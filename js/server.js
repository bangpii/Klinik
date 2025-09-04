const express = require("express");
const app = express();
const cors = require("cors");
const port = 3000;
const db = require("./database");
const path = require("path");

app.use(cors()); // Letakkan di bawah 'const app = express()'
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve file statis dari direktori utama (css, js, dll)
app.use(express.static(__dirname));

// Endpoint register yang disederhanakan
app.post("/api/register", (req, res) => {
  const { username, email, password } = req.body;

  const sql = `INSERT INTO pasien (username, email, password, createdAt) 
               VALUES (?, ?, ?, datetime('now'))`;

  db.run(sql, [username, email, password], function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.json({
      message: "Registrasi berhasil",
      user: {
        id: this.lastID,
        username,
        email,
        role: "pasien",
      },
    });
  });
});

// Modified login endpoint without bcrypt
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  // Urutan pengecekan: admin -> dokter -> resepsionis -> pasien
  const tables = [
    { name: "admin", role: "admin" },
    { name: "dokter", role: "dokter" },
    { name: "resepsionis", role: "resepsionis" },
    { name: "pasien", role: "pasien" },
  ];

  // Fungsi untuk mengecek satu tabel
  const checkTable = (table, callback) => {
    const sql = `SELECT * FROM ${table.name} WHERE username = ?`;
    db.get(sql, [username], (err, row) => {
      if (err) return callback(err);
      if (!row) return callback(null, null);

      // Bandingkan password plaintext
      if (row.password === password) {
        callback(null, {
          id: row.id,
          username: row.username,
          email: row.email || null,
          role: table.role,
          createdAt: row.createdAt || null,
        });
      } else {
        callback(null, null);
      }
    });
  };

  // Cek semua tabel secara berurutan
  (async function () {
    for (const table of tables) {
      try {
        const user = await new Promise((resolve) => {
          checkTable(table, (err, user) => {
            if (err) throw err;
            resolve(user);
          });
        });

        if (user) {
          return res.json({
            message: "Login berhasil",
            user,
          });
        }
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    }

    // Jika tidak ditemukan di semua tabel
    res.status(400).json({ error: "Username atau password salah" });
  })();
});

// API: Tampilkan semua akun
app.get("/api/users", (req, res) => {
  const sql = `SELECT id, username, email, createdAt FROM pasien`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ users: rows });
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});


// API: Hapus akun (DELETE)
app.delete("/api/users/:id", (req, res) => {
  const id = req.params.id;
  const sql = `DELETE FROM pasien WHERE id = ?`;

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  });
});

// API: Update akun (PUT) tanpa bcrypt
app.put("/api/users/:id", (req, res) => {
  const id = req.params.id;
  const { username, email, password } = req.body;

  // Validasi input
  if (!username || !email) {
    return res.status(400).json({ error: "Username dan email harus diisi" });
  }

  try {
    let sql, params;

    if (password) {
      // Jika ada password baru, update dengan password plaintext
      sql = `UPDATE pasien SET username = ?, email = ?, password = ? WHERE id = ?`;
      params = [username, email, password, id];
    } else {
      // Jika tidak ada password baru, hanya update username dan email
      sql = `UPDATE pasien SET username = ?, email = ? WHERE id = ?`;
      params = [username, email, id];
    }

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: "Username sudah digunakan" });
        }
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "User tidak ditemukan" });
      }

      res.json({
        message: "User berhasil diupdate",
        changes: this.changes,
      });
    });
  } catch (error) {
    res.status(500).json({ error: "Gagal mengupdate user" });
  }
});

// Untuk halaman pasien (jika diperlukan endpoint khusus)
app.get("/pasien", (req, res) => {
  res.sendFile(path.join(__dirname, "html/pasien.html"));
});

// API: Get user by ID (tambahkan sebelum app.listen)
app.get("/api/users/:id", (req, res) => {
  const id = req.params.id;
  const sql = `SELECT id, username, email FROM pasien WHERE id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(row);
  });
});

// Di server.js, perbaiki endpoint /api/dokter seperti ini:
// dokter =========================================

// API: Tampilkan semua dokter
app.get("/api/dokter", (req, res) => {
  const sql = `SELECT id, username, email, createdAt FROM dokter`; // Hapus createdAt karena tidak ada di tabel
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows); // Kirim langsung array, bukan objek dengan properti dokter
  });
});

// API: Get single doctor
app.get("/api/dokter/:id", (req, res) => {
  const id = req.params.id;
  const sql = `SELECT id, username, email FROM dokter WHERE id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Dokter tidak ditemukan" });
    }
    res.json(row);
  });
});

// API: Add doctor
app.post("/api/dokter", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();

    const sql = `INSERT INTO dokter (username, email, password, createdAt) VALUES (?, ?, ?, ?)`;
    const params = [username, email, hashedPassword, createdAt];

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: "Username sudah terdaftar" });
        }
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Dokter berhasil ditambahkan", id: this.lastID });
    });
  } catch (error) {
    res.status(500).json({ error: "Gagal menambahkan dokter" });
  }
});

// API: Update doctor
app.put("/api/dokter/:id", async (req, res) => {
  const id = req.params.id;
  const { username, email, password } = req.body;

  try {
    let sql, params;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      sql = `UPDATE dokter SET username = ?, email = ?, password = ? WHERE id = ?`;
      params = [username, email, hashedPassword, id];
    } else {
      sql = `UPDATE dokter SET username = ?, email = ? WHERE id = ?`;
      params = [username, email, id];
    }

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: "Username sudah digunakan" });
        }
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Dokter tidak ditemukan" });
      }
      res.json({ message: "Data dokter berhasil diperbarui" });
    });
  } catch (error) {
    res.status(500).json({ error: "Gagal memperbarui data dokter" });
  }
});

// API: Delete doctor
app.delete("/api/dokter/:id", (req, res) => {
  const id = req.params.id;
  const sql = `DELETE FROM dokter WHERE id = ?`;

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Dokter tidak ditemukan" });
    }
    res.json({ message: "Dokter berhasil dihapus" });
  });
});

app.get("/api/dokter", (req, res) => {
  console.log("Endpoint /api/dokter dipanggil"); // Debug
  const sql = `SELECT id, username, email FROM dokter`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Error query dokter:", err); // Debug
      return res.status(500).json({ error: err.message });
    }
    console.log("Data dokter:", rows); // Debug
    res.json(rows);
  });
});

// RESEPSIONIS =========================================
// API: Tampilkan semua Resepsinis
app.get("/api/resepsionis", (req, res) => {
  const sql = `SELECT id, username, email, createdAt FROM resepsionis`; // Hapus createdAt karena tidak ada di tabel
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows); // Kirim langsung array, bukan objek dengan properti dokter
  });
});

// API: Get single doctor
app.get("/api/resepsionis/:id", (req, res) => {
  const id = req.params.id;
  const sql = `SELECT id, username, email FROM resepsionis WHERE id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Resepsionis tidak ditemukan" });
    }
    res.json(row);
  });
});

// API: Add resepsionis
app.post("/api/resepsionis", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();

    const sql = `INSERT INTO resepsionis (username, email, password, createdAt) VALUES (?, ?, ?, ?)`;
    const params = [username, email, hashedPassword, createdAt];

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: "Username sudah terdaftar" });
        }
        return res.status(500).json({ error: err.message });
      }
      res.json({
        message: "Resepsionis berhasil ditambahkan",
        id: this.lastID,
      });
    });
  } catch (error) {
    res.status(500).json({ error: "Gagal menambahkan Resepsionis" });
  }
});

// API: Update resepsionis
app.put("/api/resepsionis/:id", async (req, res) => {
  const id = req.params.id;
  const { username, email, password } = req.body;

  try {
    let sql, params;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      sql = `UPDATE resepsionis SET username = ?, email = ?, password = ? WHERE id = ?`;
      params = [username, email, hashedPassword, id];
    } else {
      sql = `UPDATE resepsionis SET username = ?, email = ? WHERE id = ?`;
      params = [username, email, id];
    }

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: "Username sudah digunakan" });
        }
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Resepsionis tidak ditemukan" });
      }
      res.json({ message: "Data dokter berhasil diperbarui" });
    });
  } catch (error) {
    res.status(500).json({ error: "Gagal memperbarui data dokter" });
  }
});

// API: Delete resepsionis
app.delete("/api/resepsionis/:id", (req, res) => {
  const id = req.params.id;
  const sql = `DELETE FROM resepsionis WHERE id = ?`;

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Resepsionis tidak ditemukan" });
    }
    res.json({ message: "Resepsionis berhasil dihapus" });
  });
});

app.get("/api/resepsionis", (req, res) => {
  console.log("Endpoint /api/resepsionis dipanggil"); // Debug
  const sql = `SELECT id, username, email FROM resepsionis`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Error query resepsionis:", err); // Debug
      return res.status(500).json({ error: err.message });
    }
    console.log("Data resepsionis:", rows); // Debug
    res.json(rows);
  });
});

// =============================konsultasi===========================
// ============================= KONSULTASI ============================

// Endpoint untuk membuat konsultasi baru (sudah baik)
app.post("/api/konsultasi", (req, res) => {
  try {
    const {
      pasien_id,
      nama,
      email,
      telepon,
      tanggal_konsultasi,
      keluhan,
      dokter_id,
    } = req.body;

    // Validasi data
    if (
      !pasien_id ||
      !nama ||
      !email ||
      !telepon ||
      !tanggal_konsultasi ||
      !keluhan ||
      !dokter_id
    ) {
      return res.status(400).json({
        error: "Semua field harus diisi",
        required_fields: [
          "pasien_id",
          "nama",
          "email",
          "telepon",
          "tanggal_konsultasi",
          "keluhan",
          "dokter_id",
        ],
      });
    }

    const sql = `INSERT INTO konsultasi 
                (pasien_id, nama, email, telepon, tanggal_konsultasi, keluhan, dokter_id, createdAt) 
                VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`;

    db.run(
      sql,
      [pasien_id, nama, email, telepon, tanggal_konsultasi, keluhan, dokter_id],
      function (err) {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({
            error: "Database error",
            details: err.message,
          });
        }

        res.status(201).json({
          success: true,
          message: "Konsultasi berhasil dikirim",
          konsultasi_id: this.lastID,
          data: req.body,
        });
      }
    );
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
});

// Ganti endpoint GET /api/konsultasi dengan ini:
app.get("/api/konsultasi", (req, res) => {
  const sql = `
    SELECT 
      k.*,
      d.id AS dokter_id,
      d.nama AS nama_dokter,
      p.username AS nama_pasien
    FROM konsultasi k
    LEFT JOIN dokter d ON k.dokter_id = d.id
    LEFT JOIN pasien p ON k.pasien_id = p.id
    ORDER BY k.createdAt DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Error fetching konsultasi:", err);
      return res.status(500).json({ error: err.message });
    }
    
    // Pastikan data dokter sesuai
    const formattedRows = rows.map(row => {
      return {
        ...row,
        nama_dokter: row.nama_dokter || `Dokter ID ${row.dokter_id}`,
        nama_pasien: row.nama_pasien || row.nama || 'Pasien tidak diketahui'
      };
    });
    
    res.json(formattedRows);
  });
});

// Endpoint untuk mendapatkan konsultasi berdasarkan ID
app.get("/api/konsultasi/:id", (req, res) => {
  const id = req.params.id;
  const sql = `SELECT k.*, d.nama AS nama_dokter, p.username AS nama_pasien
               FROM konsultasi k
               LEFT JOIN dokter d ON k.dokter_id = d.id
               LEFT JOIN pasien p ON k.pasien_id = p.id
               WHERE k.id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ 
        error: err.message,
        details: "Gagal mengambil data konsultasi"
      });
    }
    if (!row) {
      return res.status(404).json({ 
        message: "Konsultasi tidak ditemukan" 
      });
    }
    res.json(row);
  });
});

// Ganti endpoint ini juga:
app.get("/api/konsultasi/pasien/:pasien_id", (req, res) => {
  const pasien_id = req.params.pasien_id;
  
  const sql = `
    SELECT 
      k.*,
      d.nama AS nama_dokter
    FROM konsultasi k
    JOIN dokter d ON k.dokter_id = d.id
    WHERE k.pasien_id = ?
    ORDER BY k.createdAt DESC
  `;

  db.all(sql, [pasien_id], (err, rows) => {
    if (err) {
      console.error("Error fetching konsultasi:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Endpoint untuk mendapatkan konsultasi berdasarkan dokter_id - VERSI PERBAIKAN
app.get("/api/konsultasi/dokter/:dokter_id", (req, res) => {
  const dokter_id = req.params.dokter_id;
  
  const sql = `
    SELECT 
      k.*,
      d.nama AS nama_dokter,
      p.username AS nama_pasien
    FROM konsultasi k
    JOIN dokter d ON k.dokter_id = d.id
    LEFT JOIN pasien p ON k.pasien_id = p.id
    WHERE k.dokter_id = ?
    ORDER BY k.createdAt DESC
  `;

  db.all(sql, [dokter_id], (err, rows) => {
    if (err) {
      console.error("Error fetching doctor consultations:", err);
      return res.status(500).json({ 
        error: "Gagal mengambil data konsultasi dokter",
        details: err.message
      });
    }
    
    res.json(rows);
  });
});

// Endpoint untuk update konsultasi (sudah baik)
app.put("/api/konsultasi/:id", (req, res) => {
  const id = req.params.id;
  const { nama, email, telepon, tanggal_konsultasi, keluhan, status } =
    req.body;

  // Validasi input
  if (
    !id ||
    !nama ||
    !email ||
    !telepon ||
    !tanggal_konsultasi ||
    !keluhan ||
    !status
  ) {
    return res.status(400).json({
      error: "Semua field harus diisi",
      received: req.body,
    });
  }

  const sql = `UPDATE konsultasi SET 
               nama = ?, 
               email = ?, 
               telepon = ?, 
               tanggal_konsultasi = ?, 
               keluhan = ?, 
               status = ? 
               WHERE id = ?`;

  const params = [
    nama,
    email,
    telepon,
    tanggal_konsultasi,
    keluhan,
    status,
    id,
  ];

  db.run(sql, params, function (err) {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        error: err.message,
        sql: sql,
        params: params,
      });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Konsultasi tidak ditemukan" });
    }
    res.json({
      message: "Data konsultasi berhasil diperbarui",
      changes: this.changes,
    });
  });
});

// Endpoint untuk menghapus konsultasi (sudah baik)
app.delete("/api/konsultasi/:id", (req, res) => {
  const id = req.params.id;
  const sql = `DELETE FROM konsultasi WHERE id = ?`;

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Konsultasi tidak ditemukan" });
    }
    res.json({
      message: "Konsultasi berhasil dihapus",
      changes: this.changes,
    });
  });
});

// Endpoint debug sederhana (opsional)
app.get("/api/konsultasi-debug/:id", (req, res) => {
  const id = req.params.id;
  const sql = "SELECT id, nama, email, telepon, status FROM konsultasi WHERE id = ?";

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error",
        error: err.message,
      });
    }
    if (!row) {
      return res.status(404).json({
        success: false,
        message: "Data tidak ditemukan",
      });
    }
    res.json({
      success: true,
      message: "Data ditemukan",
      data: row,
    });
  });
});

// Endpoint test (opsional)
app.get("/api/test", (req, res) => {
  res.json({ 
    message: "Test berhasil", 
    timestamp: new Date(),
    status: "API berjalan normal"
  });
});
// =================================================
// API: Get all jadwal dokter
// ============================= JADWAL DOKTER ============================

// API: Get all jadwal dokter with dokter name
app.get("/api/jadwal-dokter", (req, res) => {
  const sql = `SELECT j.*, d.nama AS nama_dokter 
               FROM jadwal_dokter j
               JOIN dokter d ON j.dokter_id = d.id
               ORDER BY j.tanggal DESC, j.jam_mulai ASC`;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Error fetching jadwal dokter:", err);
      return res.status(500).json({ error: err.message });
    }
    
    // Format tanggal to YYYY-MM-DD for easier display
    const formattedRows = rows.map(row => ({
      ...row,
      tanggal: row.tanggal.split('T')[0] // Remove time part if exists
    }));
    
    res.json(formattedRows);
  });
});

// API: Get single jadwal dokter by ID
app.get("/api/jadwal-dokter/:id", (req, res) => {
  const id = req.params.id;
  const sql = `SELECT j.*, d.nama AS nama_dokter 
               FROM jadwal_dokter j
               JOIN dokter d ON j.dokter_id = d.id
               WHERE j.id = ?`;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Jadwal tidak ditemukan" });
    }
    
    // Format tanggal to YYYY-MM-DD for the edit form
    if (row.tanggal) {
      row.tanggal = row.tanggal.split('T')[0];
    }
    
    res.json(row);
  });
});

// API: Update jadwal dokter
app.put("/api/jadwal-dokter/:id", (req, res) => {
  const id = req.params.id;
  const { tanggal, jam_mulai, jam_selesai, kuota, tersedia } = req.body;

  // Validasi input
  if (!tanggal || !jam_mulai || !jam_selesai || !kuota || !tersedia) {
    return res.status(400).json({ 
      error: "Semua field harus diisi",
      required_fields: ["tanggal", "jam_mulai", "jam_selesai", "kuota", "tersedia"]
    });
  }

  const sql = `UPDATE jadwal_dokter SET 
                tanggal = ?,
                jam_mulai = ?,
                jam_selesai = ?,
                kuota = ?,
                tersedia = ?
                WHERE id = ?`;

  db.run(sql, [tanggal, jam_mulai, jam_selesai, kuota, tersedia, id], 
    function(err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ 
            error: "Dokter sudah memiliki jadwal pada tanggal dan jam tersebut"
          });
        }
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Jadwal tidak ditemukan" });
      }
      res.json({ 
        message: "Jadwal dokter berhasil diperbarui",
        changes: this.changes
      });
    }
  );
});

// API: Delete jadwal dokter
app.delete("/api/jadwal-dokter/:id", (req, res) => {
  const id = req.params.id;
  const sql = `DELETE FROM jadwal_dokter WHERE id = ?`;

  db.run(sql, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Jadwal tidak ditemukan" });
    }
    res.json({ 
      message: "Jadwal dokter berhasil dihapus",
      changes: this.changes
    });
  });
});

// API: Search jadwal dokter by dokter name or date
app.get("/api/jadwal-dokter/search", (req, res) => {
  const searchTerm = req.query.term || '';
  
  const sql = `SELECT j.*, d.nama AS nama_dokter 
               FROM jadwal_dokter j
               JOIN dokter d ON j.dokter_id = d.id
               WHERE d.nama LIKE ? OR j.tanggal LIKE ?
               ORDER BY j.tanggal DESC, j.jam_mulai ASC`;

  const searchParam = `%${searchTerm}%`;
  
  db.all(sql, [searchParam, searchParam], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Format tanggal to YYYY-MM-DD for easier display
    const formattedRows = rows.map(row => ({
      ...row,
      tanggal: row.tanggal.split('T')[0] // Remove time part if exists
    }));
    
    res.json(formattedRows);
  });
});

// Di server.js, tambahkan sebelum app.listen()

// Endpoint untuk mendapatkan jumlah data
app.get("/api/counts", (req, res) => {
  const counts = {};

  // Query untuk jumlah pasien
  db.get("SELECT COUNT(*) as total FROM pasien", (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    counts.pasien = row.total;

    // Query untuk jumlah dokter
    db.get("SELECT COUNT(*) as total FROM dokter", (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      counts.dokter = row.total;

      // Query untuk jumlah konsultasi
      db.get("SELECT COUNT(*) as total FROM konsultasi", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        counts.konsultasi = row.total;

        res.json(counts);
      });
    });
  });
});

// ============= REKAM MEDIS ================
// REKAM MEDIS =========================================

// API: Get all medical records
app.get("/api/rekammedis", (req, res) => {
  const sql = `
    SELECT 
      r.*,
      p.username AS nama_pasien,
      d.nama AS nama_dokter,
      k.tanggal_konsultasi
    FROM rekammedis r
    LEFT JOIN pasien p ON r.pasien_id = p.id
    LEFT JOIN dokter d ON r.dokter_id = d.id
    LEFT JOIN konsultasi k ON r.konsultasi_id = k.id
    ORDER BY r.createdAt DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// API: Get medical records by patient ID
app.get("/api/rekammedis/pasien/:pasien_id", (req, res) => {
  const pasien_id = req.params.pasien_id;
  const sql = `
    SELECT 
      r.*,
      d.nama AS nama_dokter
    FROM rekammedis r
    LEFT JOIN dokter d ON r.dokter_id = d.id
    WHERE r.pasien_id = ?
    ORDER BY r.createdAt DESC
  `;

  db.all(sql, [pasien_id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// API: Get single medical record
app.get("/api/rekammedis/:id", (req, res) => {
  const id = req.params.id;
  const sql = `
    SELECT 
      r.*,
      p.username AS nama_pasien,
      d.nama AS nama_dokter,
      k.tanggal_konsultasi
    FROM rekammedis r
    LEFT JOIN pasien p ON r.pasien_id = p.id
    LEFT JOIN dokter d ON r.dokter_id = d.id
    LEFT JOIN konsultasi k ON r.konsultasi_id = k.id
    WHERE r.id = ?
  `;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Rekam medis tidak ditemukan" });
    }
    res.json(row);
  });
});

// API: Add medical record
app.post("/api/rekammedis", (req, res) => {
  const {
    pasien_id,
    dokter_id,
    konsultasi_id,
    diagnosa,
    tindakan,
    resep_obat,
    biaya,
    status_pembayaran,
    catatan
  } = req.body;

  // Validate required fields
  if (!pasien_id || !dokter_id || !diagnosa || !tindakan || !biaya) {
    return res.status(400).json({ 
      error: "pasien_id, dokter_id, diagnosa, tindakan, dan biaya harus diisi" 
    });
  }

  const sql = `
    INSERT INTO rekammedis (
      pasien_id, dokter_id, konsultasi_id, diagnosa, 
      tindakan, resep_obat, biaya, status_pembayaran, catatan
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    pasien_id,
    dokter_id,
    konsultasi_id || null,
    diagnosa,
    tindakan,
    resep_obat || null,
    biaya,
    status_pembayaran || 'belum lunas',
    catatan || null
  ];

  db.run(sql, params, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: "Rekam medis berhasil ditambahkan",
      id: this.lastID
    });
  });
});

// API: Update medical record
app.put("/api/rekammedis/:id", (req, res) => {
  const id = req.params.id;
  const {
    diagnosa,
    tindakan,
    resep_obat,
    biaya,
    status_pembayaran,
    catatan
  } = req.body;

  // Validate required fields
  if (!diagnosa || !tindakan || !biaya) {
    return res.status(400).json({ 
      error: "diagnosa, tindakan, dan biaya harus diisi" 
    });
  }

  const sql = `
    UPDATE rekammedis SET
      diagnosa = ?,
      tindakan = ?,
      resep_obat = ?,
      biaya = ?,
      status_pembayaran = ?,
      catatan = ?
    WHERE id = ?
  `;

  const params = [
    diagnosa,
    tindakan,
    resep_obat || null,
    biaya,
    status_pembayaran || 'belum lunas',
    catatan || null,
    id
  ];

  db.run(sql, params, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Rekam medis tidak ditemukan" });
    }
    res.json({ 
      message: "Rekam medis berhasil diperbarui",
      changes: this.changes
    });
  });
});

// API: Delete medical record
app.delete("/api/rekammedis/:id", (req, res) => {
  const id = req.params.id;
  const sql = `DELETE FROM rekammedis WHERE id = ?`;

  db.run(sql, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Rekam medis tidak ditemukan" });
    }
    res.json({ 
      message: "Rekam medis berhasil dihapus",
      changes: this.changes
    });
  });
});

// Jalankan server
app.listen(port, () => {
  console.log(`✅ Server berjalan di http://localhost:${port}`);
});
