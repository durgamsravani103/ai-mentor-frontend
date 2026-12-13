
import api from "./api";

// Generate 30 personalized daily tasks
export const generateDailyTasks = async (userId) => {
  const response = await api.post("/daily-task/generate", null, {
    params: { user_id: userId },
  });

  return response.data;
};

// Get all daily tasks
export const getTodayTasks = async (userId) => {
  const response = await api.get("/daily-task/today", {
    params: { user_id: userId },
  });

  return response.data;
};

// Mark task as completed
export const completeTask = async (taskId, userId) => {
  const response = await api.put(
    `/daily-task/complete/${taskId}`,
    null,
    {
      params: { user_id: userId },
    }
  );

  return response.data;
};
