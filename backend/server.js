const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;

const JWT_SECRET = "edupath-navigator-secret-key-2024";

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./database.db");

// Enhanced database schema
db.serialize(() => {
  // Drop and recreate tables to ensure correct schema
  db.run(`DROP TABLE IF EXISTS favorites`);
  db.run(`DROP TABLE IF EXISTS assessments`);
  db.run(`DROP TABLE IF EXISTS careers`);
  db.run(`DROP TABLE IF EXISTS users`);

  // Recreate tables with correct schema
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    interests TEXT,
    skills TEXT,
    subjects TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS careers (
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

  db.run(`CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    careerId INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(careerId) REFERENCES careers(id),
    UNIQUE(userId, careerId)
  )`);

  console.log("✅ Database tables created with correct schema");
});

// Function to seed initial career data
const seedCareers = () => {
  const careers = [
    {
      title: "Software Engineer",
      description: "Design and develop software applications and systems",
      detailed_description:
        "Software engineers design, develop, test, and maintain software systems. They work with programming languages, frameworks, and tools to create applications that solve real-world problems.",
      required_skills: JSON.stringify([
        "Programming",
        "Problem Solving",
        "Algorithms",
        "Data Structures",
      ]),
      required_subjects: JSON.stringify([
        "Computer Science",
        "Mathematics",
        "Software Engineering",
      ]),
      salary_range: "$80,000 - $150,000",
      growth_trajectory: "22% growth (Much faster than average)",
      universities: JSON.stringify(["MIT", "Stanford", "Carnegie Mellon"]),
      courses: JSON.stringify([
        "Data Structures",
        "Algorithms",
        "Web Development",
      ]),
      tags: "programming, technology, computer science, problem solving",
    },
    {
      title: "Data Scientist",
      description: "Analyze complex data to help organizations make decisions",
      detailed_description:
        "Data scientists use statistical analysis, machine learning, and data visualization to extract insights from data.",
      required_skills: JSON.stringify([
        "Statistics",
        "Machine Learning",
        "Python",
        "Data Analysis",
      ]),
      required_subjects: JSON.stringify([
        "Mathematics",
        "Statistics",
        "Computer Science",
      ]),
      salary_range: "$95,000 - $165,000",
      growth_trajectory: "31% growth (Much faster than average)",
      universities: JSON.stringify(["Harvard", "Stanford", "MIT"]),
      courses: JSON.stringify([
        "Machine Learning",
        "Statistics",
        "Data Mining",
      ]),
      tags: "mathematics, statistics, programming, analysis",
    },
    // Add more careers as needed
  ];

  // Clear existing careers
  db.run("DELETE FROM careers", (err) => {
    if (err) console.error("Error clearing careers:", err);

    // Insert new careers
    const stmt = db.prepare(
      "INSERT INTO careers (title, description, detailed_description, required_skills, required_subjects, salary_range, growth_trajectory, universities, courses, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );

    careers.forEach((career) => {
      stmt.run(
        career.title,
        career.description,
        career.detailed_description,
        career.required_skills,
        career.required_subjects,
        career.salary_range,
        career.growth_trajectory,
        career.universities,
        career.courses,
        career.tags
      );
    });

    stmt.finalize();
    console.log("✅ Careers seeded successfully");
  });
};

// Seed careers on startup
seedCareers();

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  console.log("Auth header:", req.headers["authorization"]);
  console.log("Token received:", token ? "Yes" : "No");

  if (!token) {
    console.log("No token provided");
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.log("Token verification failed:", err.message);
      return res.status(403).json({ error: "Invalid or expired token" });
    }

    console.log("Token verified for user:", decoded.userId);
    req.user = decoded;
    next();
  });
};

// Existing endpoints (unchanged)
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword],
      function (err) {
        if (err) {
          return res.status(400).json({ error: "Email already exists" });
        }

        const token = jwt.sign({ userId: this.lastID }, JWT_SECRET);
        res.status(201).json({
          token,
          user: { id: this.lastID, name, email },
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (err || !user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  });
});

app.post("/api/assess", authenticateToken, (req, res) => {
  const { interests, skills, subjects } = req.body;
  const userId = req.user.userId; // Get userId from authenticated token

  // Validate required fields
  if (!interests || !skills || !subjects) {
    return res
      .status(400)
      .json({ error: "All assessment fields are required" });
  }

  db.run("DELETE FROM assessments WHERE userId = ?", [userId], (err) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Server error" });
    }

    db.run(
      "INSERT INTO assessments (userId, interests, skills, subjects) VALUES (?, ?, ?, ?)",
      [
        userId,
        JSON.stringify(interests),
        JSON.stringify(skills),
        JSON.stringify(subjects),
      ],
      function (err) {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ error: "Server error" });
        }
        res.json({
          message: "Assessment saved successfully",
          assessmentId: this.lastID,
        });
      }
    );
  });
});

app.get("/api/recommendations/:userId", authenticateToken, (req, res) => {
  const userId = req.params.userId;

  // Verify that the authenticated user is accessing their own data
  if (parseInt(userId) !== req.user.userId) {
    return res.status(403).json({ error: "Access denied" });
  }

  db.get(
    "SELECT * FROM assessments WHERE userId = ?",
    [userId],
    (err, assessment) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Server error" });
      }

      if (!assessment) {
        return res.status(404).json({
          error: "Assessment not found. Please complete the assessment first.",
        });
      }

      const interests = JSON.parse(assessment.interests);
      const skills = JSON.parse(assessment.skills);
      const subjects = JSON.parse(assessment.subjects);

      db.all("SELECT * FROM careers", [], (err, careers) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ error: "Server error" });
        }

        const recommendations = careers
          .map((career) => {
            const careerTags = career.tags
              .toLowerCase()
              .split(",")
              .map((tag) => tag.trim());
            let score = 0;

            interests.forEach((interest) => {
              if (
                careerTags.some((tag) => tag.includes(interest.toLowerCase()))
              ) {
                score += 3;
              }
            });

            skills.forEach((skill) => {
              if (careerTags.some((tag) => tag.includes(skill.toLowerCase()))) {
                score += 2;
              }
            });

            subjects.forEach((subject) => {
              if (
                careerTags.some((tag) => tag.includes(subject.toLowerCase()))
              ) {
                score += 1;
              }
            });

            return { ...career, score };
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 10);

        res.json(recommendations);
      });
    }
  );
});

// NEW ENDPOINTS

// Get user dashboard data - SIMPLIFIED VERSION
app.get("/api/dashboard", authenticateToken, (req, res) => {
  const userId = req.user.userId;

  console.log("Dashboard request for user:", userId);

  // First, just get basic assessment data without the createdAt column
  db.all(
    "SELECT id, userId, interests, skills, subjects FROM assessments WHERE userId = ? ORDER BY id DESC",
    [userId],
    (err, assessments) => {
      if (err) {
        console.error("Dashboard assessments error:", err);
        return res
          .status(500)
          .json({ error: "Assessments query failed: " + err.message });
      }

      console.log("Found assessments:", assessments);

      // Get favorites
      db.all(
        "SELECT careerId FROM favorites WHERE userId = ?",
        [userId],
        (err, favorites) => {
          if (err) {
            console.error("Dashboard favorites error:", err);
            return res
              .status(500)
              .json({ error: "Favorites query failed: " + err.message });
          }

          console.log("Found favorites:", favorites);

          // Parse assessment data safely
          const parsedAssessments = assessments.map((assess) => {
            try {
              return {
                id: assess.id,
                userId: assess.userId,
                interests: JSON.parse(assess.interests || "[]"),
                skills: JSON.parse(assess.skills || "[]"),
                subjects: JSON.parse(assess.subjects || "[]"),
                // Add a mock date for now
                createdAt: new Date().toISOString(),
              };
            } catch (parseError) {
              console.error("Error parsing assessment:", parseError);
              return {
                id: assess.id,
                userId: assess.userId,
                interests: [],
                skills: [],
                subjects: [],
                createdAt: new Date().toISOString(),
              };
            }
          });

          // Return simple dashboard data
          res.json({
            assessments: parsedAssessments,
            favorites: favorites || [],
            stats: {
              totalAssessments: assessments.length,
              totalFavorites: favorites.length,
              lastAssessmentDate:
                assessments.length > 0 ? new Date().toISOString() : null,
            },
            message: "Dashboard data loaded successfully",
          });
        }
      );
    }
  );
});

// Get career details
app.get("/api/career/:id", authenticateToken, (req, res) => {
  const careerId = req.params.id;

  db.get("SELECT * FROM careers WHERE id = ?", [careerId], (err, career) => {
    if (err) {
      console.error("Career details error:", err);
      return res.status(500).json({ error: "Server error" });
    }

    if (!career) {
      return res.status(404).json({ error: "Career not found" });
    }

    // Check if career is favorited by user
    db.get(
      "SELECT id FROM favorites WHERE userId = ? AND careerId = ?",
      [req.user.userId, careerId],
      (err, favorite) => {
        if (err) {
          console.error("Favorite check error:", err);
          // Continue without favorite status
        }

        // Safely parse career data
        try {
          const careerData = {
            ...career,
            isFavorited: !!favorite,
            required_skills: career.required_skills
              ? JSON.parse(career.required_skills)
              : [],
            required_subjects: career.required_subjects
              ? JSON.parse(career.required_subjects)
              : [],
            universities: career.universities
              ? JSON.parse(career.universities)
              : [],
            courses: career.courses ? JSON.parse(career.courses) : [],
          };
          res.json(careerData);
        } catch (parseError) {
          console.error("Error parsing career data:", parseError);
          // Return career with empty arrays if parsing fails
          res.json({
            ...career,
            isFavorited: !!favorite,
            required_skills: [],
            required_subjects: [],
            universities: [],
            courses: [],
          });
        }
      }
    );
  });
});

// Favorite/unfavorite career
app.post("/api/favorite", authenticateToken, (req, res) => {
  const { careerId } = req.body;
  const userId = req.user.userId;

  // Check if already favorited
  db.get(
    "SELECT id FROM favorites WHERE userId = ? AND careerId = ?",
    [userId, careerId],
    (err, existing) => {
      if (err) return res.status(500).json({ error: "Server error" });

      if (existing) {
        // Remove favorite
        db.run(
          "DELETE FROM favorites WHERE userId = ? AND careerId = ?",
          [userId, careerId],
          function (err) {
            if (err) return res.status(500).json({ error: "Server error" });
            res.json({ message: "Removed from favorites", isFavorited: false });
          }
        );
      } else {
        // Add favorite
        db.run(
          "INSERT INTO favorites (userId, careerId) VALUES (?, ?)",
          [userId, careerId],
          function (err) {
            if (err) return res.status(500).json({ error: "Server error" });
            res.json({ message: "Added to favorites", isFavorited: true });
          }
        );
      }
    }
  );
});

// Get user favorites
// Get user favorites
app.get("/api/favorites", authenticateToken, (req, res) => {
  const userId = req.user.userId;

  db.all(
    `SELECT c.* FROM careers c 
     JOIN favorites f ON c.id = f.careerId 
     WHERE f.userId = ? 
     ORDER BY f.createdAt DESC`,
    [userId],
    (err, favorites) => {
      if (err) {
        console.error("Favorites error:", err);
        return res.status(500).json({ error: "Server error" });
      }
      res.json(favorites || []);
    }
  );
});

// Get assessment analytics
app.get("/api/analytics/:assessmentId", authenticateToken, (req, res) => {
  const assessmentId = req.params.assessmentId;
  const userId = req.user.userId;

  db.get(
    "SELECT * FROM assessments WHERE id = ? AND userId = ?",
    [assessmentId, userId],
    (err, assessment) => {
      if (err) {
        console.error("Analytics error:", err);
        return res.status(500).json({ error: "Server error" });
      }

      if (!assessment) {
        return res.status(404).json({ error: "Assessment not found" });
      }

      try {
        const interests = JSON.parse(assessment.interests || "[]");
        const skills = JSON.parse(assessment.skills || "[]");
        const subjects = JSON.parse(assessment.subjects || "[]");

        // Generate analytics data
        const analytics = {
          interests: interests.map((interest) => ({
            name: interest,
            value: Math.floor(Math.random() * 50) + 50, // More realistic scores
          })),
          skills: skills.map((skill) => ({
            name: skill,
            value: Math.floor(Math.random() * 50) + 50,
          })),
          subjects: subjects.map((subject) => ({
            name: subject,
            value: Math.floor(Math.random() * 50) + 50,
          })),
          assessmentDate: assessment.createdAt,
        };

        res.json(analytics);
      } catch (parseError) {
        console.error(
          "Error parsing assessment data for analytics:",
          parseError
        );
        res.status(500).json({ error: "Error processing assessment data" });
      }
    }
  );
});

// Debug endpoint to check database structure
app.get("/api/debug/tables", authenticateToken, (req, res) => {
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table'",
    [],
    (err, tables) => {
      if (err) {
        console.error("Debug tables error:", err);
        return res.status(500).json({ error: err.message });
      }
      res.json({ tables });
    }
  );
});

app.get("/api/debug/assessments", authenticateToken, (req, res) => {
  const userId = req.user.userId;
  db.all(
    "SELECT * FROM assessments WHERE userId = ?",
    [userId],
    (err, assessments) => {
      if (err) {
        console.error("Debug assessments error:", err);
        return res.status(500).json({ error: err.message });
      }
      res.json({ assessments });
    }
  );
});

app.get("/api/debug/favorites", authenticateToken, (req, res) => {
  const userId = req.user.userId;
  db.all(
    "SELECT * FROM favorites WHERE userId = ?",
    [userId],
    (err, favorites) => {
      if (err) {
        console.error("Debug favorites error:", err);
        return res.status(500).json({ error: err.message });
      }
      res.json({ favorites });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
