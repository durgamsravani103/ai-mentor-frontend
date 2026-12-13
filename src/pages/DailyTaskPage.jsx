
import { useEffect, useState } from "react";
import { getTodayTasks, completeTask } from "../services/dailyTaskService";
import { useNavigate } from "react-router-dom";

function DailyTaskPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState(null);

  const navigate = useNavigate();

  const userId = localStorage.getItem("userId") || "1";

  useEffect(() => {
    loadTasks();
  }, []);

  // Load tasks from database
  const loadTasks = async () => {
    try {
      setLoading(true);

      const response = await getTodayTasks(userId);

      setTasks(response.tasks || []);

    } catch (error) {
      console.error("Failed to load daily tasks:", error);
      alert("Failed to load Daily Tasks");
    } finally {
      setLoading(false);
    }
  };

  // Calculate progress
  const completedTasks = tasks.filter(
    (task) => task.status
  ).length;

  const totalTasks = tasks.length;

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Complete task
  const markCompleted = async (taskId) => {
    try {
      setCompletingId(taskId);

      await completeTask(taskId, userId);

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === taskId
            ? { ...task, status: true }
            : task
        )
      );

    } catch (error) {
      console.error("Failed to complete task:", error);
      alert("Failed to complete task");
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div
      style={{
        padding: "30px",
        background: "#f8fafc",
        minHeight: "100vh",
        color: "#1e293b",
      }}
    >
      <h1 style={{ color: "#1e3a8a" }}>
        AI Daily Tasks
      </h1>

      <p style={{ color: "#64748b" }}>
        Complete your personalized daily learning activities.
      </p>

      {loading ? (
        <h3>Loading daily tasks...</h3>
      ) : tasks.length === 0 ? (
        <div
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3>No daily tasks available.</h3>

          <p>Please generate your career roadmap first.</p>

          <button
            onClick={() => navigate("/roadmap")}
            style={buttonStyle}
          >
            Go to Roadmap
          </button>
        </div>
      ) : (
        <>
          {/* Progress Section */}
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              marginBottom: "25px",
              border: "1px solid #e2e8f0",
            }}
          >
            <h2>30-Day Learning Progress</h2>

            <h3>
              {completedTasks} / {totalTasks} Tasks Completed
            </h3>

            <div
              style={{
                width: "100%",
                height: "12px",
                background: "#e2e8f0",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  background: "#2563eb",
                  borderRadius: "10px",
                  transition: "width 0.3s ease",
                }}
              />
            </div>

            <p style={{ color: "#2563eb", fontWeight: "bold" }}>
              {progress}% Completed
            </p>

            <p style={{ color: "#64748b" }}>
              Pending Tasks: {totalTasks - completedTasks}
            </p>
          </div>

          {/* All tasks completed */}
          {progress === 100 && (
            <div
              style={{
                background: "#dcfce7",
                padding: "18px",
                borderRadius: "10px",
                marginBottom: "20px",
                color: "#166534",
              }}
            >
              <h3>Congratulations!</h3>
              <p>You have completed all your daily learning tasks.</p>
            </div>
          )}

          {/* Daily Tasks */}
          {tasks.map((task) => (
            <div
              key={task.id}
              style={{
                background: "white",
                border: "1px solid #e2e8f0",
                marginBottom: "15px",
                padding: "20px",
                borderRadius: "12px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <h3 style={{ color: "#1e3a8a" }}>
                  Day {task.day}
                </h3>

                <span
                  style={{
                    background: task.status ? "#dcfce7" : "#fef3c7",
                    color: task.status ? "#166534" : "#92400e",
                    padding: "6px 12px",
                    borderRadius: "20px",
                    fontSize: "13px",
                    fontWeight: "bold",
                  }}
                >
                  {task.status ? "Completed" : "Pending"}
                </span>
              </div>

              <p
                style={{
                  color: "#334155",
                  lineHeight: "1.7",
                }}
              >
                {task.task}
              </p>

              {!task.status && (
                <button
                  onClick={() => markCompleted(task.id)}
                  disabled={completingId === task.id}
                  style={{
                    ...buttonStyle,
                    opacity: completingId === task.id ? 0.6 : 1,
                    cursor:
                      completingId === task.id
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {completingId === task.id
                    ? "Updating..."
                    : "Mark as Complete"}
                </button>
              )}
            </div>
          ))}

          <button
            onClick={() => navigate("/interview")}
            style={{
              ...buttonStyle,
              marginTop: "15px",
            }}
          >
            Continue to Mock Interview →
          </button>
        </>
      )}
    </div>
  );
}

const buttonStyle = {
  background: "#2563eb",
  color: "white",
  border: "none",
  padding: "11px 20px",
  borderRadius: "7px",
  cursor: "pointer",
  fontWeight: "bold",
};

export default DailyTaskPage;
