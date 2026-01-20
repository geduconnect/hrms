import React, { useEffect, useState, useRef } from "react";
import api from "../api";
import Chart from "chart.js/auto";

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    onLeaveToday: 0,
    pendingLeaves: 0,
    checkedInToday: 0,
  });

  const attendanceCanvasRef = useRef(null);
  const leaveCanvasRef = useRef(null);

  const attendanceChartRef = useRef(null);
  const leaveChartRef = useRef(null);

  /* ---------- FETCH STATS ---------- */
  useEffect(() => {
    api.get("/dashboard/stats")
      .then(res => setStats(res.data))
      .catch(err => {
        console.error("Stats error", err);
      });
  }, []);

  /* ---------- ATTENDANCE CHART ---------- */
  useEffect(() => {
    if (!attendanceCanvasRef.current) return;

    // Destroy old chart
    if (attendanceChartRef.current) {
      attendanceChartRef.current.destroy();
    }

    attendanceChartRef.current = new Chart(attendanceCanvasRef.current, {
      type: "doughnut",
      data: {
        labels: ["Checked In", "Not Checked In"],
        datasets: [
          {
            data: [
              stats.checkedInToday,
              Math.max(stats.totalEmployees - stats.checkedInToday, 0),
            ],
            backgroundColor: ["#4CAF50", "#E0E0E0"],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });

    return () => {
      attendanceChartRef.current?.destroy();
    };
  }, [stats.checkedInToday, stats.totalEmployees]);

  /* ---------- LEAVE CHART ---------- */
  useEffect(() => {
    if (!leaveCanvasRef.current) return;

    if (leaveChartRef.current) {
      leaveChartRef.current.destroy();
    }

    leaveChartRef.current = new Chart(leaveCanvasRef.current, {
      type: "pie",
      data: {
        labels: ["On Leave", "Pending Approval"],
        datasets: [
          {
            data: [stats.onLeaveToday, stats.pendingLeaves],
            backgroundColor: ["#2196F3", "#FFC107"],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });

    return () => {
      leaveChartRef.current?.destroy();
    };
  }, [stats.onLeaveToday, stats.pendingLeaves]);

  return (
    <>
      {/* Cards */}
      <section className="cards">
        <div className="card">
          <p>Total Employees</p>
          <h1>{stats.totalEmployees}</h1>
        </div>

        <div className="card">
          <p>On Leave Today</p>
          <h1>{stats.onLeaveToday}</h1>
        </div>

        <div className="card">
          <p>Pending Approvals</p>
          <h1>{stats.pendingLeaves}</h1>
        </div>

        <div className="card">
          <p>Checked In Today</p>
          <h1>{stats.checkedInToday}</h1>
        </div>
      </section>

      {/* Charts */}
      <section className="charts">
        <div className="chart-card">
          <h4>Today's Attendance</h4>
          <div style={{ height: 250 }}>
            <canvas ref={attendanceCanvasRef} />
          </div>
        </div>

        <div className="chart-card">
          <h4>Leave Status</h4>
          <div style={{ height: 250 }}>
            <canvas ref={leaveCanvasRef} />
          </div>
        </div>
      </section>
    </>
  );
};
