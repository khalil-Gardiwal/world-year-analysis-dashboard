import React, { useState } from "react";

function App() {
  const [year, setYear] = useState(2015);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setData(null);

    try {
      const res = await fetch(
  `${process.env.REACT_APP_API_URL}/api/year/${year}`
);
      const result = await res.json();
      setData(result);
    } catch (error) {
      setData({ error: "Could not connect to backend server." });
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🌍 World Analytics Dashboard</h1>
      <p style={styles.subtitle}>
        Analyze population, GDP, and life expectancy using Pandas + Seaborn
      </p>

      <div style={styles.card}>
        <label style={styles.label}>Select Year: {year}</label>

        <input
          type="range"
          min="2000"
          max="2025"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          style={styles.slider}
        />

        <button onClick={fetchData} style={styles.button}>
          Analyze
        </button>
      </div>

      {loading && <p style={styles.loading}>Loading analysis...</p>}
      {data?.error && <p style={styles.error}>{data.error}</p>}

      {data && !data.error && (
        <div style={styles.results}>
          <div style={styles.summaryGrid}>
            <SummaryCard title="Countries" value={data.summary.countries_analyzed} />
            <SummaryCard
              title="Total Population"
              value={data.summary.total_population.toLocaleString()}
            />
            <SummaryCard
              title="Total GDP"
              value={`$${Number(data.summary.total_gdp).toLocaleString()}`}
            />
            <SummaryCard
              title="Avg Life Expectancy"
              value={`${data.summary.average_life_expectancy} years`}
            />
          </div>

          <div style={styles.insightBox}>
            <h2>💡 Key Insights</h2>
            {data.insights.map((item, index) => (
              <p key={index}>• {item}</p>
            ))}
          </div>

          <div style={styles.chartGrid}>
            <ChartCard
              title="📊 Population Analysis"
              chart={data.charts.population}
            />
            <ChartCard
              title="💰 GDP Analysis"
              chart={data.charts.gdp}
            />
            <ChartCard
              title="👶 Life Expectancy Analysis"
              chart={data.charts.life_expectancy}
            />
          </div>

          <h2>Detailed Data Table - {data.year}</h2>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Country</th>
                <th style={styles.th}>Population</th>
                <th style={styles.th}>GDP</th>
                <th style={styles.th}>Life Expectancy</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((item, index) => (
                <tr key={index}>
                  <td style={styles.td}>{item.country}</td>
                  <td style={styles.td}>{Number(item.population).toLocaleString()}</td>
                  <td style={styles.td}>${Number(item.gdp).toLocaleString()}</td>
                  <td style={styles.td}>
                    {Number(item.life_expectancy).toFixed(2)} years
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value }) {
  return (
    <div style={styles.summaryCard}>
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  );
}

function ChartCard({ title, chart }) {
  return (
    <div style={styles.chartCard}>
      <h2>{title}</h2>
      <img
        src={`data:image/png;base64,${chart}`}
        alt={title}
        style={styles.chart}
      />
    </div>
  );
}

const styles = {
  container: {
    textAlign: "center",
    padding: "40px",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f4f6f8",
    minHeight: "100vh",
  },
  title: {
    fontSize: "38px",
    marginBottom: "5px",
  },
  subtitle: {
    color: "#666",
    marginBottom: "30px",
  },
  card: {
    background: "white",
    padding: "25px",
    borderRadius: "14px",
    display: "inline-block",
    boxShadow: "0 6px 18px rgba(0,0,0,0.1)",
    minWidth: "430px",
  },
  label: {
    display: "block",
    fontSize: "18px",
    marginBottom: "15px",
    fontWeight: "bold",
  },
  slider: {
    width: "100%",
    marginBottom: "20px",
  },
  button: {
    padding: "12px 28px",
    fontSize: "16px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  loading: {
    marginTop: "20px",
    fontWeight: "bold",
  },
  error: {
    marginTop: "20px",
    color: "red",
    fontWeight: "bold",
  },
  results: {
    marginTop: "40px",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
    marginBottom: "30px",
  },
  summaryCard: {
    background: "white",
    padding: "20px",
    borderRadius: "14px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  insightBox: {
    background: "white",
    padding: "25px",
    borderRadius: "14px",
    textAlign: "left",
    maxWidth: "1000px",
    margin: "0 auto 30px auto",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  chartGrid: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "30px",
    maxWidth: "1000px",
    margin: "0 auto 40px auto",
  },
  chartCard: {
    background: "white",
    padding: "25px",
    borderRadius: "14px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  chart: {
    width: "100%",
    borderRadius: "10px",
  },
  table: {
    margin: "20px auto",
    borderCollapse: "collapse",
    width: "90%",
    background: "white",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  th: {
    backgroundColor: "#2563eb",
    color: "white",
    padding: "12px",
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #ddd",
  },
};

export default App;