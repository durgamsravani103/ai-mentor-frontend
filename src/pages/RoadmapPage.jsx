
import { useEffect, useState, Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { generateRoadmap } from "../services/roadmapService";

function formatInline(text) {
  const cleaned = text
    .replace(/\\\*/g, "*")
    .replace(/\\#/g, "#")
    .replace(/\\`/g, "`");

  const parts = cleaned.split(/(\*\*.*?\*\*|\*[^*]+\*|`[^`]+`)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          style={{
            background: "#e2e8f0",
            padding: "2px 6px",
            borderRadius: "4px",
            color: "#1e40af",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return part;
  });
}

function renderRoadmap(text) {
  if (!text) {
    return <p>No roadmap available. Please generate your roadmap again.</p>;
  }

  const lines = text
    .replace(/\r\n/g, "\n")
    .replace(/\\\n/g, "\n")
    .split("\n");

  return lines.map((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      return <div key={index} style={{ height: "8px" }} />;
    }

    if (/^---+$/.test(trimmed)) {
      return <hr key={index} style={{ border: "1px solid #e2e8f0" }} />;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);

    if (heading) {
      const level = heading[1].length;
      const HeadingTag = level <= 2 ? "h2" : "h3";

      return (
        <HeadingTag
          key={index}
          style={{
            color: "#1e3a8a",
            marginTop: "22px",
            marginBottom: "10px",
            fontWeight: "700",
          }}
        >
          {formatInline(heading[2])}
        </HeadingTag>
      );
    }

    const bullet = trimmed.match(/^[*+-]\s+(.+)$/);

    if (bullet) {
      return (
        <div
          key={index}
          style={{
            display: "flex",
            gap: "10px",
            margin: "8px 0",
            paddingLeft: "12px",
            color: "#1f2937",
          }}
        >
          <span style={{ color: "#2563eb" }}>•</span>
          <span>{formatInline(bullet[1])}</span>
        </div>
      );
    }

    const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (numbered) {
      return (
        <div
          key={index}
          style={{
            display: "flex",
            gap: "10px",
            margin: "8px 0",
            paddingLeft: "12px",
            color: "#1f2937",
          }}
        >
          <span style={{ color: "#2563eb", fontWeight: "bold" }}>
            {trimmed.match(/^\d+/)[0]}.
          </span>
          <span>{formatInline(numbered[1])}</span>
        </div>
      );
    }

    return (
      <p
        key={index}
        style={{
          color: "#1f2937",
          lineHeight: "1.8",
          margin: "8px 0",
        }}
      >
        {formatInline(trimmed)}
      </p>
    );
  });
}

function RoadmapPage() {
  const [roadmap, setRoadmap] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    loadRoadmap();
  }, []);

  const loadRoadmap = async () => {
    try {
      setLoading(true);
      setError("");

      const userId = localStorage.getItem("userId") || "1";
      const response = await generateRoadmap(userId);

      if (response.success && response.roadmap) {
        setRoadmap(response.roadmap);
      } else {
        setError("Roadmap generation failed. Please try again.");
      }
    } catch (error) {
      console.error("Roadmap Error:", error);
      setError("Unable to load roadmap. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "1000px",
        margin: "auto",
        background: "#ffffff",
        minHeight: "100vh",
      }}
    >
      <h1
        style={{
          color: "#172554",
          fontSize: "28px",
          fontWeight: "700",
          marginBottom: "20px",
        }}
      >
        AI Career Roadmap
      </h1>

      {loading ? (
        <div style={{ color: "#1f2937", padding: "30px" }}>
          <h3>Generating your personalized roadmap...</h3>
        </div>
      ) : error ? (
        <div style={{ color: "#b91c1c", padding: "20px" }}>
          <p>{error}</p>
          <button onClick={loadRoadmap}>Try Again</button>
        </div>
      ) : (
        <Fragment>
          <div
            style={{
              background: "#ffffff",
              padding: "25px",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              lineHeight: "1.8",
              color: "#1f2937",
              fontSize: "15px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
          >
            {renderRoadmap(roadmap)}
          </div>

          <button
            onClick={() => navigate("/daily-task")}
            style={{
              marginTop: "25px",
              padding: "13px 22px",
              background: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "15px",
              fontWeight: "600",
            }}
          >
            Continue to Daily Tasks →
          </button>
        </Fragment>
      )}
    </div>
  );
}

export default RoadmapPage;
