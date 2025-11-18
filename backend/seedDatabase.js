const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.db");

const careers = [
  {
    title: "Software Engineer",
    description: "Design and develop software applications and systems",
    detailed_description:
      "Software engineers design, develop, test, and maintain software systems. They work with programming languages, frameworks, and tools to create applications that solve real-world problems. Software engineering offers excellent career growth and competitive salaries.",
    required_skills: JSON.stringify([
      "Programming",
      "Problem Solving",
      "Algorithms",
      "Data Structures",
      "Debugging",
    ]),
    required_subjects: JSON.stringify([
      "Computer Science",
      "Mathematics",
      "Logic",
      "Software Engineering",
    ]),
    salary_range: "$80,000 - $150,000",
    growth_trajectory: "22% growth (Much faster than average)",
    universities: JSON.stringify([
      "MIT",
      "Stanford",
      "Carnegie Mellon",
      "UC Berkeley",
      "University of Washington",
    ]),
    courses: JSON.stringify([
      "Data Structures",
      "Algorithms",
      "Web Development",
      "Database Systems",
      "Software Engineering",
    ]),
    tags: "programming, technology, computer science, problem solving, mathematics, software development",
  },
  {
    title: "Data Scientist",
    description: "Analyze complex data to help organizations make decisions",
    detailed_description:
      "Data scientists use statistical analysis, machine learning, and data visualization to extract insights from data. They help organizations make data-driven decisions and build predictive models.",
    required_skills: JSON.stringify([
      "Statistics",
      "Machine Learning",
      "Python",
      "Data Analysis",
      "SQL",
    ]),
    required_subjects: JSON.stringify([
      "Mathematics",
      "Statistics",
      "Computer Science",
      "Data Science",
    ]),
    salary_range: "$95,000 - $165,000",
    growth_trajectory: "31% growth (Much faster than average)",
    universities: JSON.stringify([
      "Harvard",
      "Stanford",
      "MIT",
      "University of Michigan",
      "NYU",
    ]),
    courses: JSON.stringify([
      "Machine Learning",
      "Statistics",
      "Data Mining",
      "Python Programming",
      "Data Visualization",
    ]),
    tags: "mathematics, statistics, programming, analysis, machine learning, data analysis",
  },
  {
    title: "Graphic Designer",
    description: "Create visual content for digital and print media",
    detailed_description:
      "Graphic designers create visual concepts to communicate ideas that inspire, inform, and captivate consumers. They develop the overall layout and production design for various applications.",
    required_skills: JSON.stringify([
      "Creativity",
      "Adobe Creative Suite",
      "Typography",
      "Layout Design",
      "Color Theory",
    ]),
    required_subjects: JSON.stringify([
      "Art",
      "Design",
      "Visual Arts",
      "Digital Media",
    ]),
    salary_range: "$45,000 - $85,000",
    growth_trajectory: "3% growth (Slower than average)",
    universities: JSON.stringify([
      "RISD",
      "Parsons",
      "Pratt Institute",
      "SCAD",
      "ArtCenter",
    ]),
    courses: JSON.stringify([
      "Graphic Design",
      "Typography",
      "Digital Illustration",
      "Brand Identity",
      "UI/UX Design",
    ]),
    tags: "art, creativity, design, visual communication, adobe, graphic design",
  },
  {
    title: "Marketing Manager",
    description: "Develop and implement marketing strategies for businesses",
    detailed_description:
      "Marketing managers plan, direct, and coordinate marketing efforts. They oversee marketing campaigns, analyze market trends, and work to increase brand awareness and sales.",
    required_skills: JSON.stringify([
      "Strategic Planning",
      "Digital Marketing",
      "Analytics",
      "Communication",
      "Leadership",
    ]),
    required_subjects: JSON.stringify([
      "Marketing",
      "Business",
      "Psychology",
      "Communications",
    ]),
    salary_range: "$70,000 - $140,000",
    growth_trajectory: "10% growth (Faster than average)",
    universities: JSON.stringify([
      "University of Pennsylvania",
      "University of Michigan",
      "NYU",
      "UT Austin",
      "University of Florida",
    ]),
    courses: JSON.stringify([
      "Digital Marketing",
      "Consumer Behavior",
      "Brand Management",
      "Market Research",
      "Social Media Marketing",
    ]),
    tags: "business, communication, creativity, psychology, social media, marketing",
  },
  {
    title: "Teacher",
    description: "Educate students in various subjects and grade levels",
    detailed_description:
      "Teachers educate students and create engaging lesson plans. They assess student progress, provide feedback, and create inclusive learning environments.",
    required_skills: JSON.stringify([
      "Communication",
      "Patience",
      "Lesson Planning",
      "Classroom Management",
      "Adaptability",
    ]),
    required_subjects: JSON.stringify([
      "Education",
      "Subject Specialization",
      "Child Development",
      "Pedagogy",
    ]),
    salary_range: "$45,000 - $85,000",
    growth_trajectory: "4% growth (Average)",
    universities: JSON.stringify([
      "University of Michigan",
      "Stanford",
      "Harvard",
      "UCLA",
      "Columbia University",
    ]),
    courses: JSON.stringify([
      "Educational Psychology",
      "Curriculum Development",
      "Classroom Management",
      "Special Education",
      "Teaching Methods",
    ]),
    tags: "education, communication, patience, subject expertise, mentoring, teaching",
  },
  {
    title: "Financial Analyst",
    description: "Evaluate financial data and investment opportunities",
    detailed_description:
      "Financial analysts provide guidance to businesses and individuals making investment decisions. They assess the performance of stocks, bonds, and other types of investments.",
    required_skills: JSON.stringify([
      "Financial Analysis",
      "Excel",
      "Data Modeling",
      "Risk Assessment",
      "Accounting",
    ]),
    required_subjects: JSON.stringify([
      "Finance",
      "Economics",
      "Accounting",
      "Mathematics",
    ]),
    salary_range: "$65,000 - $120,000",
    growth_trajectory: "9% growth (Faster than average)",
    universities: JSON.stringify([
      "University of Pennsylvania",
      "NYU",
      "University of Michigan",
      "UT Austin",
      "Boston College",
    ]),
    courses: JSON.stringify([
      "Corporate Finance",
      "Investment Analysis",
      "Financial Modeling",
      "Accounting",
      "Economics",
    ]),
    tags: "mathematics, finance, analysis, economics, accounting, financial analysis",
  },
  {
    title: "Doctor",
    description: "Diagnose and treat medical conditions and diseases",
    detailed_description:
      "Doctors examine patients, diagnose illnesses, and provide treatment. They may specialize in various areas of medicine and work in hospitals, clinics, or private practices.",
    required_skills: JSON.stringify([
      "Medical Knowledge",
      "Diagnosis",
      "Patient Care",
      "Communication",
      "Problem Solving",
    ]),
    required_subjects: JSON.stringify([
      "Biology",
      "Chemistry",
      "Anatomy",
      "Physiology",
      "Medical Sciences",
    ]),
    salary_range: "$150,000 - $400,000",
    growth_trajectory: "3% growth (Average)",
    universities: JSON.stringify([
      "Harvard Medical School",
      "Johns Hopkins",
      "Stanford",
      "Mayo Clinic",
      "UCSF",
    ]),
    courses: JSON.stringify([
      "Anatomy",
      "Physiology",
      "Pharmacology",
      "Pathology",
      "Clinical Medicine",
    ]),
    tags: "medicine, biology, helping others, science, anatomy, healthcare",
  },
  {
    title: "Mechanical Engineer",
    description: "Design and build mechanical systems and devices",
    detailed_description:
      "Mechanical engineers design, develop, build, and test mechanical devices. They work on everything from small components to large systems like vehicles and machinery.",
    required_skills: JSON.stringify([
      "CAD Software",
      "Physics",
      "Problem Solving",
      "Manufacturing",
      "Thermodynamics",
    ]),
    required_subjects: JSON.stringify([
      "Mathematics",
      "Physics",
      "Engineering",
      "Mechanics",
    ]),
    salary_range: "$70,000 - $120,000",
    growth_trajectory: "7% growth (As fast as average)",
    universities: JSON.stringify([
      "MIT",
      "Stanford",
      "UC Berkeley",
      "University of Michigan",
      "Georgia Tech",
    ]),
    courses: JSON.stringify([
      "Thermodynamics",
      "Mechanics",
      "CAD Design",
      "Materials Science",
      "Fluid Dynamics",
    ]),
    tags: "engineering, physics, mathematics, problem solving, mechanics, design",
  },
];

db.serialize(() => {
  db.run("DELETE FROM careers");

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
  console.log("Database seeded successfully with enhanced career data!");
  db.close();
});
