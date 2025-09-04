const sqlite3 = require("sqlite3").verbose();

const DBSOURCE = "klinik.db";

let db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    console.error(err.message);
    throw err;
  } else {
    console.log("Connected to the SQLite database.");

    // Tabel pasien
    db.run(
      `CREATE TABLE IF NOT EXISTS pasien (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT,
        password TEXT,
        createdAt TEXT
      )`,
      (err) => {
        if (err) console.error("Error creating pasien table:", err.message);
        else console.log("Table 'pasien' ready");
      }
    );

    // Tabel dokter
    db.run(
      `CREATE TABLE IF NOT EXISTS dokter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT,
    username TEXT UNIQUE,
    email TEXT,
    password TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
      (err) => {
        if (err) {
          console.error("Error creating dokter table:", err.message);
        } else {
          console.log("Table 'dokter' ready");

          // Cek apakah kolom 'nama' sudah ada, jika belum maka tambahkan (opsional jika kamu pakai DB yang sudah ada sebelumnya)
          db.run(`ALTER TABLE dokter ADD COLUMN nama TEXT`, (alterErr) => {
            if (alterErr && !alterErr.message.includes("duplicate column")) {
              console.error("Error adding nama column:", alterErr.message);
            }
          });

          const insert = `INSERT OR IGNORE INTO dokter 
          (id, nama, username, email, password, createdAt) 
          VALUES (?, ?, ?, ?, ?, ?)`;

          const doctors = [
            [
              1,
              "Dr. Baihaqie Ar Rafi",
              "baihaqiearrafi",
              "baihaqiearrafi@gmail.com",
              "klinikmariana",
              new Date().toISOString(),
            ],
            [
              2,
              "Dr. Rio Pratama",
              "riopratama",
              "riopratama@gmail.com",
              "klinikmariana",
              new Date().toISOString(),
            ],
            [
              3,
              "Dr. Sarah Ritongga",
              "sarahritongga",
              "sarahritongga@gmail.com",
              "klinikmariana",
              new Date().toISOString(),
            ],
            [
              4,
              "Dr. Ilham Syahputra",
              "ilhamsyahputra",
              "ilhamsyahputra@gmail.com",
              "klinikmariana",
              new Date().toISOString(),
            ],
          ];

          doctors.forEach((doctor) => {
            db.run(insert, doctor);
          });
        }
      }
    );

    // Tabel resepsionis
    db.run(
      `CREATE TABLE IF NOT EXISTS resepsionis (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT,
        password TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      )`,
      (err) => {
        if (err) {
          console.error("Error creating resepsionis table:", err.message);
        } else {
          console.log("Table 'resepsionis' ready");

          const insert = `INSERT OR IGNORE INTO resepsionis 
            (username, email, password, createdAt) 
            VALUES (?, ?, ?, ?)`;

          const resepsionisData = [
            "fadhilatunnisa",
            "fadhilatunnisa@gmail.com",
            "klinikmariana",
            new Date().toISOString(),
          ];

          db.run(insert, resepsionisData, (err) => {
            if (err) {
              console.error("Error inserting resepsionis:", err.message);
            } else {
              console.log("Data resepsionis berhasil ditambahkan");
            }
          });
        }
      }
    );

    // Tabel admin (hanya username dan password)
    db.run(
      `CREATE TABLE IF NOT EXISTS admin (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
      )`,
      (err) => {
        if (err) {
          console.error("Error creating admin table:", err.message);
        } else {
          console.log("Table 'admin' ready");

          const insert = `INSERT OR IGNORE INTO admin (username, password) VALUES (?, ?)`;
          db.run(insert, ["admin", "klinikmariana"], (err) => {
            if (err) {
              console.error("Error inserting admin:", err.message);
            } else {
              console.log("Admin default berhasil ditambahkan");
            }
          });
        }
      }
    );

    db.run(
      `CREATE TABLE IF NOT EXISTS konsultasi (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pasien_id INTEGER,
        nama TEXT NOT NULL,
        email TEXT NOT NULL,
        telepon TEXT NOT NULL,
        tanggal_konsultasi TEXT NOT NULL,
        keluhan TEXT NOT NULL,
        dokter_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending', -- Tambahkan status: pending | diterima | ditolak
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pasien_id) REFERENCES pasien(id),
        FOREIGN KEY (dokter_id) REFERENCES dokter(id)
      )`,
      (err) => {
        if (err) console.error("Error creating konsultasi table:", err.message);
        else console.log("Table 'konsultasi' ready");
      }
    );

    // Tabel jadwal_dokter
    db.run(
      `CREATE TABLE IF NOT EXISTS jadwal_dokter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dokter_id INTEGER NOT NULL,
    tanggal TEXT NOT NULL,
    jam_mulai TEXT NOT NULL,
    jam_selesai TEXT NOT NULL,
    kuota INTEGER DEFAULT 5,
    tersedia INTEGER DEFAULT 5,
    FOREIGN KEY (dokter_id) REFERENCES dokter(id),
    UNIQUE(dokter_id, tanggal, jam_mulai)
  )`,
      (err) => {
        if (err)
          console.error("Error creating jadwal_dokter table:", err.message);
        else console.log("Table 'jadwal_dokter' ready");
      }
    );

    // Cek apakah data sudah ada
    db.get(`SELECT COUNT(*) as count FROM jadwal_dokter`, (err, row) => {
      if (!err && row.count === 0) {
        const insertJadwal = `INSERT INTO jadwal_dokter 
      (dokter_id, tanggal, jam_mulai, jam_selesai, kuota, tersedia)
      VALUES (?, ?, ?, ?, ?, ?)`;

        const jadwalData = [
          [1, "2025-06-01", "07:00", "12:00", 10, 10],
          [2, "2025-06-01", "12:00", "18:00", 10, 10],
          [3, "2025-06-01", "18:00", "01:00", 10, 10],
          [4, "2025-06-02", "01:00", "07:00", 10, 10],
        ];

        jadwalData.forEach((j) => db.run(insertJadwal, j));
      }
    });

    // In database.js, add this to the db.run callback after other tables
    db.run(
      `CREATE TABLE IF NOT EXISTS rekammedis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pasien_id INTEGER NOT NULL,
    dokter_id INTEGER NOT NULL,
    konsultasi_id INTEGER,
    diagnosa TEXT NOT NULL,
    tindakan TEXT NOT NULL,
    resep_obat TEXT,
    biaya INTEGER NOT NULL,
    status_pembayaran TEXT DEFAULT 'belum lunas',
    catatan TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pasien_id) REFERENCES pasien(id),
    FOREIGN KEY (dokter_id) REFERENCES dokter(id),
    FOREIGN KEY (konsultasi_id) REFERENCES konsultasi(id)
  )`,
      (err) => {
        if (err) console.error("Error creating rekammedis table:", err.message);
        else console.log("Table 'rekammedis' ready");
      }
    );
  }
});



module.exports = db;
