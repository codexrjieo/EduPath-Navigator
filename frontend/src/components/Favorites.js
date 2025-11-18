import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Favorites = ({ user }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3001/api/favorites", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setFavorites(data);
      } else {
        setError(data.error || "Failed to load favorites");
      }
    } catch (err) {
      setError("Failed to load favorites. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (careerId) => {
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
        // Remove from local state
        setFavorites(favorites.filter((career) => career.id !== careerId));
      } else {
        setError(data.error || "Failed to remove favorite");
      }
    } catch (err) {
      setError("Failed to remove favorite. Please try again.");
    }
  };

  if (loading) {
    return <div className="loading">Loading your favorites...</div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Your Saved Careers</h1>
        <p>Careers you've bookmarked for future reference</p>
      </div>

      {error && <div className="error">{error}</div>}

      {favorites.length === 0 ? (
        <div className="empty-state">
          <h3>No saved careers yet</h3>
          <p>Start exploring careers and save ones you're interested in!</p>
          <div className="empty-state-actions">
            <Link to="/recommendations" className="btn btn-primary">
              Explore Careers
            </Link>
            <Link to="/assessment" className="btn btn-secondary">
              Take Assessment
            </Link>
          </div>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((career) => (
            <div key={career.id} className="career-card favorite-card">
              <div className="card-header">
                <h3>{career.title}</h3>
                <button
                  className="btn-remove"
                  onClick={() => removeFavorite(career.id)}
                  title="Remove from favorites"
                >
                  ×
                </button>
              </div>
              <p className="career-description">{career.description}</p>
              <div className="card-tags">
                <small>
                  <strong>Tags:</strong> {career.tags}
                </small>
              </div>
              <div className="card-actions">
                <Link to={`/career/${career.id}`} className="btn btn-small">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="page-actions">
        <Link to="/recommendations" className="btn btn-secondary">
          Back to All Careers
        </Link>
        <Link to="/dashboard" className="btn">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Favorites;
