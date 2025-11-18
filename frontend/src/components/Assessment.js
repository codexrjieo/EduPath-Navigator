import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Assessment = ({ user }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    interests: [],
    skills: [],
    subjects: [],
  });
  const [message, setMessage] = useState("");

  // Check if user exists
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
  }, [user, navigate]);

  const interestOptions = [
    "Technology",
    "Art & Design",
    "Science",
    "Business",
    "Healthcare",
    "Education",
    "Sports",
    "Music",
    "Writing",
    "Helping Others",
  ];

  const skillOptions = [
    "Problem Solving",
    "Communication",
    "Leadership",
    "Creativity",
    "Analysis",
    "Programming",
    "Public Speaking",
    "Research",
    "Organization",
    "Teamwork",
  ];

  const subjectOptions = [
    "Mathematics",
    "Science",
    "English",
    "History",
    "Computer Science",
    "Art",
    "Music",
    "Physical Education",
    "Psychology",
    "Business Studies",
  ];

  const handleCheckboxChange = (category, value) => {
    setFormData((prev) => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter((item) => item !== value)
        : [...prev[category], value],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    console.log("Form data:", formData);
    console.log("User:", user);
    console.log("Token:", localStorage.getItem("token"));

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("Please log in again");
        return;
      }

      const response = await fetch("http://localhost:3001/api/assess", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          interests: formData.interests,
          skills: formData.skills,
          subjects: formData.subjects,
        }),
      });

      console.log("Response status:", response.status);

      const data = await response.json();
      console.log("Response data:", data);

      if (response.ok) {
        setMessage("Assessment saved successfully!");
        setTimeout(() => navigate("/recommendations"), 1500);
      } else {
        setMessage(data.error || "Error saving assessment. Please try again.");
      }
    } catch (err) {
      console.error("Assessment error:", err);
      setMessage("Error saving assessment. Please try again.");
    }
  };

  const renderCheckboxGroup = (title, options, category) => (
    <div className="form-group">
      <label>{title}:</label>
      <div className="checkbox-group">
        {options.map((option) => (
          <div key={option} className="checkbox-item">
            <input
              type="checkbox"
              id={`${category}-${option}`}
              checked={formData[category].includes(option)}
              onChange={() => handleCheckboxChange(category, option)}
            />
            <label htmlFor={`${category}-${option}`}>{option}</label>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="form">
      <h2>Career Assessment</h2>
      <p>
        Please select your interests, skills, and favorite subjects to get
        personalized career recommendations.
      </p>

      <form onSubmit={handleSubmit}>
        {renderCheckboxGroup("Interests", interestOptions, "interests")}
        {renderCheckboxGroup("Skills", skillOptions, "skills")}
        {renderCheckboxGroup("Favorite Subjects", subjectOptions, "subjects")}

        {message && (
          <div
            className={message.includes("successfully") ? "success" : "error"}
          >
            {message}
          </div>
        )}

        <button type="submit" className="btn">
          Submit Assessment
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate("/recommendations")}
        >
          View Current Recommendations
        </button>
      </form>
    </div>
  );
};

export default Assessment;
