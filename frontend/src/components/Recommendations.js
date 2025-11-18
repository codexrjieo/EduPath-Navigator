import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

const Recommendations = ({ user }) => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState(new Set());

  useEffect(() => {
    fetchRecommendations();
    fetchFavorites();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in again");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://localhost:3001/api/recommendations/${user.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setError("Session expired. Please log in again.");
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setRecommendations(data);
      } else {
        setError(
          data.error ||
            "No assessment found. Please complete the assessment first."
        );
      }
    } catch (err) {
      setError("Failed to fetch recommendations. Please try again.");
      console.error("Error fetching recommendations:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3001/api/favorites", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const favoritesData = await response.json();
        const favoriteIds = new Set(favoritesData.map((career) => career.id));
        setFavorites(favoriteIds);
      }
    } catch (err) {
      console.error("Failed to fetch favorites");
    }
  };

  const toggleFavorite = async (careerId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3001/api/favorite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ careerId }),
      });

      const data = await response.json();

      if (response.ok) {
        // Update local favorites state
        const newFavorites = new Set(favorites);
        if (data.isFavorited) {
          newFavorites.add(careerId);
        } else {
          newFavorites.delete(careerId);
        }
        setFavorites(newFavorites);
      } else {
        setError(data.error || "Failed to update favorite");
      }
    } catch (err) {
      setError("Failed to update favorite. Please try again.");
    }
  };

  if (loading) {
    return <div className="loading">Loading recommendations...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <h2>Career Recommendations</h2>
        <div className="error">{error}</div>
        <button className="btn" onClick={() => navigate("/assessment")}>
          Take Assessment
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>Your Career Recommendations</h2>
        <p>
          Based on your assessment, here are the top career matches for you:
        </p>
      </div>

      {recommendations.length === 0 ? (
        <div className="empty-state">
          <p>No recommendations found. Please take the assessment first.</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/assessment")}
          >
            Take Assessment
          </button>
        </div>
      ) : (
        <div className="recommendations-grid">
          {recommendations.map((career, index) => (
            <div key={career.id} className="career-card">
              <div className="card-header">
                <h3>
                  {index + 1}. {career.title}
                </h3>
                <div className="card-actions">
                  <span className="score">Match: {career.score}%</span>
                  <button
                    className={`favorite-btn ${
                      favorites.has(career.id) ? "favorited" : ""
                    }`}
                    onClick={() => toggleFavorite(career.id)}
                    title={
                      favorites.has(career.id)
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                  >
                    {favorites.has(career.id) ? "★" : "☆"}
                  </button>
                </div>
              </div>
              <p>{career.description}</p>
              <div className="card-tags">
                <small>
                  <strong>Related areas:</strong> {career.tags}
                </small>
              </div>
              <div className="card-actions">
                <Link to={`/career/${career.id}`} className="btn btn-small">
                  View Details
                </Link>
                {favorites.has(career.id) && (
                  <span className="favorite-badge">Saved</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="page-actions">
        <button
          className="btn btn-primary"
          onClick={() => navigate("/assessment")}
        >
          Retake Assessment
        </button>
        <Link to="/favorites" className="btn btn-secondary">
          View Saved Careers ({favorites.size})
        </Link>
        <Link to="/dashboard" className="btn">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Recommendations;
