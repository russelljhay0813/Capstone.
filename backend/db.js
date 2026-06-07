import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "bwest.db");

export function openDb() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) reject(err);
      else resolve(db);
    });
  });
}

export function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

export function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function get(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

async function columnExists(db, table, column) {
  const rows = await all(db, `PRAGMA table_info(${table})`);
  return rows.some((row) => row.name === column);
}

async function addColumnIfMissing(db, table, column, type) {
  if (!(await columnExists(db, table, column))) {
    await run(db, `ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
}

export async function initDb(db) {
  await run(db, `PRAGMA foreign_keys = ON`);

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      units INTEGER NOT NULL,
      schedule TEXT NOT NULL,
      room TEXT NOT NULL,
      instructor TEXT NOT NULL,
      addedAt INTEGER NOT NULL
    )`,
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      studentId TEXT UNIQUE NOT NULL,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      middleName TEXT,
      suffix TEXT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      gender TEXT,
      dob TEXT,
      age INTEGER,
      civilStatus TEXT,
      nationality TEXT,
      religion TEXT,
      educationLevel TEXT NOT NULL,
      program TEXT,
      yearLevel TEXT,
      gradeLevel TEXT,
      strand TEXT,
      studentType TEXT,
      academicYear TEXT,
      semester TEXT,
      section TEXT,
      previousSchool TEXT,
      lastGrade TEXT,
      contactNumber TEXT,
      city TEXT,
      province TEXT,
      zip TEXT,
      fatherName TEXT,
      fatherOccupation TEXT,
      fatherContact TEXT,
      motherName TEXT,
      motherOccupation TEXT,
      motherContact TEXT,
      guardianName TEXT,
      guardianOccupation TEXT,
      guardianContact TEXT,
      guardianRelation TEXT,
      parentName TEXT,
      parentContact TEXT,
      parentAddress TEXT,
      emergencyName TEXT,
      emergencyContact TEXT,
      emergencyAddress TEXT,
      emergencyRelation TEXT,
      status TEXT NOT NULL,
      submittedAt TEXT NOT NULL,
      reviewedAt TEXT,
      reviewNote TEXT
    )`,
  );
  await addColumnIfMissing(db, "students", "fatherName", "TEXT");
  await addColumnIfMissing(db, "students", "fatherOccupation", "TEXT");
  await addColumnIfMissing(db, "students", "fatherContact", "TEXT");
  await addColumnIfMissing(db, "students", "motherName", "TEXT");
  await addColumnIfMissing(db, "students", "motherOccupation", "TEXT");
  await addColumnIfMissing(db, "students", "motherContact", "TEXT");
  await addColumnIfMissing(db, "students", "guardianName", "TEXT");
  await addColumnIfMissing(db, "students", "guardianOccupation", "TEXT");
  await addColumnIfMissing(db, "students", "guardianContact", "TEXT");
  await addColumnIfMissing(db, "students", "guardianRelation", "TEXT");
  await addColumnIfMissing(db, "students", "emergencyAddress", "TEXT");

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS grades (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      subjectId TEXT NOT NULL,
      grade REAL NOT NULL,
      remarks TEXT,
      submittedAt INTEGER NOT NULL,
      FOREIGN KEY (studentId) REFERENCES students(studentId),
      FOREIGN KEY (subjectId) REFERENCES subjects(id)
    )`,
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      subjectId TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      updatedAt INTEGER NOT NULL,
      FOREIGN KEY (studentId) REFERENCES students(studentId),
      FOREIGN KEY (subjectId) REFERENCES subjects(id),
      UNIQUE(studentId, subjectId, date)
    )`,
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      program TEXT,
      assessed INTEGER NOT NULL,
      paid INTEGER NOT NULL,
      balance INTEGER NOT NULL
    )`,
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS clearances (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      studentName TEXT NOT NULL,
      program TEXT,
      amountCleared INTEGER NOT NULL,
      referenceNumber TEXT NOT NULL,
      issuedAt TEXT NOT NULL,
      issuedBy TEXT NOT NULL,
      semester TEXT NOT NULL,
      status TEXT NOT NULL,
      createdAt TEXT NOT NULL
    )`,
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      amount REAL NOT NULL,
      checkoutUrl TEXT NOT NULL,
      referenceNumber TEXT NOT NULL,
      status TEXT NOT NULL,
      description TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )`,
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      createdAt INTEGER NOT NULL,
      relatedId TEXT
    )`,
  );

  const existingAccounts = await all(db, "SELECT id FROM accounts LIMIT 1");
  if (existingAccounts.length === 0) {
    const sampleAccounts = [
      { id: "2021-00145", name: "Juan Dela Cruz", program: "BSCS", assessed: 45000, paid: 45000, balance: 0 },
      { id: "2020-00892", name: "Maria Garcia", program: "BSIT", assessed: 42000, paid: 42000, balance: 0 },
      { id: "2022-00334", name: "Pedro Reyes", program: "BSA", assessed: 48000, paid: 15000, balance: 33000 },
      { id: "2021-00567", name: "Ana Santos", program: "BSEd", assessed: 38000, paid: 38000, balance: 0 },
      { id: "2023-00112", name: "Rico Mendoza", program: "BSCS", assessed: 45000, paid: 22500, balance: 22500 },
      { id: "2023-00245", name: "Lara Tan", program: "BSBA", assessed: 40000, paid: 0, balance: 40000 },
    ];

    for (const account of sampleAccounts) {
      await run(
        db,
        `INSERT OR IGNORE INTO accounts (id, name, program, assessed, paid, balance) VALUES (?, ?, ?, ?, ?, ?)`,
        [account.id, account.name, account.program, account.assessed, account.paid, account.balance],
      );
    }
  }
}
