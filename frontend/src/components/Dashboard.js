import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

const Dashboard = ({ user }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log("Dashboard - Token from localStorage:", token);

      if (!token) {
        setError("No authentication token found. Please log in again.");
        setLoading(false);
        return;
      }

      console.log("Dashboard - Making request to /api/dashboard");

      const response = await fetch("http://localhost:3001/api/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Dashboard - Response status:", response.status);
      console.log("Dashboard - Response headers:", response.headers);

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.log("Dashboard - Non-JSON response:", text);
        setError("Server returned invalid response format");
        setLoading(false);
        return;
      }

      const data = await response.json();
      console.log("Dashboard - Response data:", data);

      if (response.ok) {
        setDashboardData(data);
      } else {
        setError(data.error || `Server error: ${response.status}`);
      }
    } catch (err) {
      console.error("Dashboard - Fetch error:", err);
      setError("Network error. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const getAnalyticsData = (assessment) => {
    if (!assessment) return [];

    const interests = assessment.interests || [];
    const skills = assessment.skills || [];
    const subjects = assessment.subjects || [];

    return [
      {
        subject: "Interests",
        A: interests.length * 10,
        fullMark: 100,
      },
      {
        subject: "Skills",
        A: skills.length * 10,
        fullMark: 100,
      },
      {
        subject: "Subjects",
        A: subjects.length * 10,
        fullMark: 100,
      },
    ];
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">{error}</div>
        <button className="btn" onClick={() => navigate("/assessment")}>
          Take Assessment
        </button>
      </div>
    );
  }

  const latestAssessment = dashboardData?.assessments?.[0];

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Welcome back, {user.name}!</h1>
        <p>Here's your career path progress and recommendations</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Assessments</h3>
          <div className="stat-number">
            {dashboardData.stats?.totalAssessments || 0}
          </div>
        </div>
        <div className="stat-card">
          <h3>Saved Careers</h3>
          <div className="stat-number">
            {dashboardData.favorites?.length || 0}
          </div>
        </div>
        <div className="stat-card">
          <h3>Last Assessment</h3>
          <div className="stat-date">
            {latestAssessment
              ? new Date(latestAssessment.createdAt).toLocaleDateString()
              : "Never"}
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Recent Assessments</h3>
          {dashboardData.assessments?.length > 0 ? (
            <div className="assessment-list">
              {dashboardData.assessments.slice(0, 3).map((assessment) => (
                <div key={assessment.id} className="assessment-item">
                  <div className="assessment-date">
                    {new Date(assessment.createdAt).toLocaleDateString()}
                  </div>
                  <div className="assessment-stats">
                    <span>{assessment.interests.length} interests</span>
                    <span>{assessment.skills.length} skills</span>
                    <span>{assessment.subjects.length} subjects</span>
                  </div>
                  <Link
                    to={`/analytics/${assessment.id}`}
                    className="btn btn-small"
                  >
                    View Analytics
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p>
              No assessments yet.{" "}
              <Link to="/assessment">Take your first assessment!</Link>
            </p>
          )}
        </div>

        <div className="dashboard-card">
          <h3>Saved Careers</h3>
          {dashboardData.favorites?.length > 0 ? (
            <div className="favorites-list">
              {dashboardData.favorites.slice(0, 3).map((career) => (
                <div key={career.id} className="favorite-item">
                  <h4>{career.title}</h4>
                  <p>{career.description}</p>
                  <Link to={`/career/${career.id}`} className="btn btn-small">
                    View Details
                  </Link>
                </div>
              ))}
              {dashboardData.favorites.length > 3 && (
                <Link to="/favorites" className="btn btn-secondary">
                  View All ({dashboardData.favorites.length})
                </Link>
              )}
            </div>
          ) : (
            <p>
              No saved careers yet.{" "}
              <Link to="/recommendations">Explore careers!</Link>
            </p>
          )}
        </div>

        {latestAssessment && (
          <div className="dashboard-card full-width">
            <h3>Latest Assessment Overview</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={getAnalyticsData(latestAssessment)}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis />
                  <Radar
                    name="Assessment"
                    dataKey="A"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.6}
                  />
                  <Tooltip />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-actions">
        <Link to="/assessment" className="btn btn-primary">
          {latestAssessment ? "Retake Assessment" : "Take Assessment"}
        </Link>
        <Link to="/recommendations" className="btn btn-secondary">
          View Career Recommendations
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
