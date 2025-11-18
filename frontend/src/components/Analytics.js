import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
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
  PieChart,
  Pie,
  Cell,
} from "recharts";

const Analytics = ({ user }) => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalytics();
  }, [assessmentId]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3001/api/analytics/${assessmentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setAnalyticsData(data);
      } else {
        setError(data.error || "Failed to load analytics");
      }
    } catch (err) {
      setError("Failed to load analytics. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">{error}</div>
        <button className="btn" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="container">
        <div className="error">No analytics data found</div>
        <button className="btn" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <button className="btn btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1>Assessment Analytics</h1>
        <p>
          Assessment taken on{" "}
          {new Date(analyticsData.assessmentDate).toLocaleDateString()}
        </p>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card full-width">
          <h3>Interest Distribution</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData.interests}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" name="Match Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-card">
          <h3>Skills Radar</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={analyticsData.skills}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" />
                <PolarRadiusAxis />
                <Radar
                  name="Skill Match"
                  dataKey="value"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                  fillOpacity={0.6}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-card">
          <h3>Subjects Match</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analyticsData.subjects}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analyticsData.subjects.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-card full-width">
          <h3>Detailed Breakdown</h3>
          <div className="breakdown-grid">
            <div className="breakdown-section">
              <h4>Top Interests</h4>
              <ul>
                {analyticsData.interests.slice(0, 5).map((interest, index) => (
                  <li key={index}>
                    <span className="breakdown-label">{interest.name}</span>
                    <span className="breakdown-value">
                      {interest.value}% match
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="breakdown-section">
              <h4>Key Skills</h4>
              <ul>
                {analyticsData.skills.slice(0, 5).map((skill, index) => (
                  <li key={index}>
                    <span className="breakdown-label">{skill.name}</span>
                    <span className="breakdown-value">
                      {skill.value}% match
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="breakdown-section">
              <h4>Strongest Subjects</h4>
              <ul>
                {analyticsData.subjects.slice(0, 5).map((subject, index) => (
                  <li key={index}>
                    <span className="breakdown-label">{subject.name}</span>
                    <span className="breakdown-value">
                      {subject.value}% match
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-actions">
        <Link to="/assessment" className="btn btn-primary">
          Retake Assessment
        </Link>
        <Link to="/recommendations" className="btn btn-secondary">
          View Career Matches
        </Link>
        <Link to="/dashboard" className="btn">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Analytics;
