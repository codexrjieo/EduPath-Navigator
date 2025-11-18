import React, { useState, useEffect } from "react";

const Debug = ({ user }) => {
  const [debugData, setDebugData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDebugData();
  }, []);

  const fetchDebugData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setDebugData({ error: "No token found" });
        setLoading(false);
        return;
      }

      console.log("Debug token:", token);

      // Test each endpoint
      const endpoints = [
        { name: "tables", url: "/api/debug/tables" },
        { name: "assessments", url: "/api/debug/assessments" },
        { name: "favorites", url: "/api/debug/favorites" },
        { name: "dashboard", url: "/api/dashboard" },
      ];

      const results = {};

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(`http://localhost:3001${endpoint.url}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
          const data = await response.json();
          results[endpoint.name] = {
            status: response.status,
            data: data,
          };
        } catch (error) {
          results[endpoint.name] = {
            error: error.message,
          };
        }
      }

      setDebugData(results);
    } catch (error) {
      setDebugData({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Running debug tests...</div>;
  }

  return (
    <div className="container">
      <h2>Debug Information</h2>
      <pre>{JSON.stringify(debugData, null, 2)}</pre>
      <button onClick={fetchDebugData} className="btn">
        Refresh Debug Data
      </button>
    </div>
  );
};

export default Debug;
