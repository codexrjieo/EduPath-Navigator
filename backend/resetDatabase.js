const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");

// Delete the database file to start fresh
if (fs.existsSync("./database.db")) {
  fs.unlinkSync("./database.db");
  console.log("Old database deleted");
}

const db = new sqlite3.Database("./database.db");

db.serialize(() => {
  // Create tables with correct schema
  db.run(`CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    interests TEXT,
    skills TEXT,
    subjects TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE careers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    detailed_description TEXT,
    required_skills TEXT,
    required_subjects TEXT,
    salary_range TEXT,
    growth_trajectory TEXT,
    universities TEXT,
    courses TEXT,
    tags TEXT NOT NULL
  )`);

  db.run(`CREATE TABLE favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    careerId INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(careerId) REFERENCES careers(id),
    UNIQUE(userId, careerId)
  )`);

  console.log("✅ New database created with correct schema");
});

db.close();
