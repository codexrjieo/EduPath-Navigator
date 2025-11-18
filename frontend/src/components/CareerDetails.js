import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

const CareerDetails = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    fetchCareerDetails();
  }, [id]);

  const fetchCareerDetails = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3001/api/career/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setCareer(data);
        setIsFavorited(data.isFavorited);
      } else {
        setError(data.error || "Career not found");
      }
    } catch (err) {
      setError("Failed to load career details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3001/api/favorite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ careerId: parseInt(id) }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsFavorited(data.isFavorited);
      } else {
        setError(data.error || "Failed to update favorite");
      }
    } catch (err) {
      setError("Failed to update favorite. Please try again.");
    }
  };

  if (loading) {
    return <div className="loading">Loading career details...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">{error}</div>
        <button className="btn" onClick={() => navigate("/recommendations")}>
          Back to Careers
        </button>
      </div>
    );
  }

  if (!career) {
    return (
      <div className="container">
        <div className="error">Career not found</div>
        <button className="btn" onClick={() => navigate("/recommendations")}>
          Back to Careers
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="career-details">
        <div className="career-header">
          <button className="btn btn-back" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <div className="header-actions">
            <button
              className={`btn ${
                isFavorited ? "btn-favorited" : "btn-secondary"
              }`}
              onClick={toggleFavorite}
            >
              {isFavorited ? "★ Saved" : "☆ Save Career"}
            </button>
            <Link to="/recommendations" className="btn">
              View All Careers
            </Link>
          </div>
        </div>

        <div className="career-title-section">
          <h1>{career.title}</h1>
          <p className="career-description">{career.description}</p>
        </div>

        <div className="career-grid">
          <div className="career-card">
            <h3>📖 Detailed Description</h3>
            <p>{career.detailed_description}</p>
          </div>

          <div className="career-card">
            <h3>💼 Career Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <strong>Salary Range:</strong>
                <span>{career.salary_range}</span>
              </div>
              <div className="info-item">
                <strong>Growth Outlook:</strong>
                <span>{career.growth_trajectory}</span>
              </div>
            </div>
          </div>

          <div className="career-card">
            <h3>🛠️ Required Skills</h3>
            <div className="tags">
              {career.required_skills.map((skill, index) => (
                <span key={index} className="tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="career-card">
            <h3>📚 Related Subjects</h3>
            <div className="tags">
              {career.required_subjects.map((subject, index) => (
                <span key={index} className="tag">
                  {subject}
                </span>
              ))}
            </div>
          </div>

          <div className="career-card">
            <h3>🎓 Recommended Universities</h3>
            <ul className="list">
              {career.universities.map((university, index) => (
                <li key={index}>{university}</li>
              ))}
            </ul>
          </div>

          <div className="career-card">
            <h3>📖 Suggested Courses</h3>
            <ul className="list">
              {career.courses.map((course, index) => (
                <li key={index}>{course}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="career-actions">
          <button
            className={`btn ${isFavorited ? "btn-favorited" : "btn-primary"}`}
            onClick={toggleFavorite}
          >
            {isFavorited ? "★ Remove from Favorites" : "☆ Add to Favorites"}
          </button>
          <Link to="/assessment" className="btn btn-secondary">
            Retake Assessment
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CareerDetails;
