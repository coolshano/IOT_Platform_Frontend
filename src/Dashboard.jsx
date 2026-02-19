import React, { useEffect, useState } from "react";
import axios from "axios";
import "./dashboard.css";

import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
  Tooltip,
  Legend
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Filler, Tooltip, Legend);

export default function Dashboard() {

  const [metrics, setMetrics] = useState({});
  const [history, setHistory] = useState({
    labels: [],
    events: [],
    alerts: [],
    health: []
  });

  const loadData = () => {
    axios.get("/api/platform-health/")
      .then(res => {
        const data = res.data;
        setMetrics(data);

        setHistory(prev => ({
          labels: [...prev.labels, new Date().toLocaleTimeString()].slice(-20),
          events: [...prev.events, data.events_per_sec].slice(-20),
          alerts: [...prev.alerts, data.alerts].slice(-20),
          health: [...prev.health, data.alerts > 200 ? 0 : 1].slice(-20)
        }));
      });
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const pipeline = {
    sensors: metrics.events_per_sec || 0,
    ingestion: Math.round((metrics.events_per_sec || 0) * 0.98),
    kafka: Math.round((metrics.events_per_sec || 0) * 0.97),
    processing: Math.round((metrics.events_per_sec || 0) * 0.96),
    storage: Math.round((metrics.events_per_sec || 0) * 0.95)
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "white" } }
    },
    scales: {
      x: { ticks: { color: "white" }, grid: { color: "#334155" } },
      y: { ticks: { color: "white" }, grid: { color: "#334155" } }
    }
  };

  return (
    <div className="container">

      {/* HEADER */}
      <header className="header">
        <h2>Enterprise Surge Global IOT Platform</h2>
        <p>Real-Time Operations Command Center</p>
      </header>

      <div className="grid">
        <div className="card"><h3>Devices Online</h3><p>{metrics.devices_online}</p></div>
        <div className="card"><h3>Events/sec</h3><p>{metrics.events_per_sec}</p></div>
        <div className="card"><h3>Availability</h3><p>{metrics.availability}</p></div>
        <div className="card"><h3>Active Alerts</h3><p>{metrics.alerts}</p></div>

        <div className="card">
          <h3>System Health</h3>
          <p style={{color: metrics.alerts > 200 ? "red" : "green"}}>
            {metrics.alerts > 200 ? "Warning" : "Healthy"}
          </p>
        </div>
      </div>

      <h2 style={{marginTop:"40px"}}>Live Data Events</h2>
      <div className="pipeline">
        <div className="pipeBox"><h4>Sensors</h4><p>{pipeline.sensors}/sec</p></div>
        <div className="pipeArrow">→</div>
        <div className="pipeBox"><h4>Ingestion</h4><p>{pipeline.ingestion}/sec</p></div>
        <div className="pipeArrow">→</div>
        <div className="pipeBox"><h4>Kafka</h4><p>{pipeline.kafka}/sec</p></div>
        <div className="pipeArrow">→</div>
        <div className="pipeBox"><h4>Processing</h4><p>{pipeline.processing}/sec</p></div>
        <div className="pipeArrow">→</div>
        <div className="pipeBox"><h4>Storage</h4><p>{pipeline.storage}/sec</p></div>
      </div>

      <h2 style={{marginTop:"40px"}}>Events/sec Trend</h2>
      <Line
        data={{
          labels: history.labels,
          datasets: [{
            label: "Events/sec",
            data: history.events,
            borderColor: "#22c55e",
            backgroundColor: "rgba(34,197,94,0.2)",
            borderWidth: 3,
            tension: 0.4,
            fill: true
          }]
        }}
        options={chartOptions}
      />

      <h2 style={{marginTop:"40px"}}>Alerts Trend</h2>
      <Line
        data={{
          labels: history.labels,
          datasets: [{
            label: "Alerts",
            data: history.alerts,
            borderColor: "#f97316",
            backgroundColor: "rgba(249,115,22,0.2)",
            borderWidth: 3,
            tension: 0.4,
            fill: true
          }]
        }}
        options={chartOptions}
      />

      <h2 style={{marginTop:"40px"}}>System Health Trend</h2>
      <Line
        data={{
          labels: history.labels,
          datasets: [{
            label: "Health",
            data: history.health,
            borderColor: "#38bdf8",
            backgroundColor: "rgba(56,189,248,0.2)",
            borderWidth: 3,
            tension: 0.4,
            fill: true
          }]
        }}
        options={chartOptions}
      />

      {/* FOOTER */}
      <footer className="footer">
        © 2026 Enterprise IoT Platform designed by Shannon Smith
      </footer>

    </div>
  );
}
