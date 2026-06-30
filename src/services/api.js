import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

// Tasks
export const createTask     = (data) => API.post('/tasks', data);
export const getAllTasks    = ()     => API.get('/tasks');
export const getTaskStats   = ()     => API.get('/tasks/stats');
export const updateTask     = (id,d) => API.put(`/tasks/${id}`, d);
export const toggleComplete = (id)   => API.patch(`/tasks/${id}/complete`);
export const deleteTask     = (id)   => API.delete(`/tasks/${id}`);

// Habits
export const createHabit  = (data)     => API.post('/habits', data);
export const getAllHabits = ()         => API.get('/habits');
export const checkInHabit = (id, note) => API.post(`/habits/${id}/checkin`, { note });
export const deleteHabit  = (id)       => API.delete(`/habits/${id}`);

// AI
export const extractTask      = (rawInput)                => API.post('/ai/extract', { rawInput });
export const prioritizeTasks  = (tasks)                   => API.post('/ai/prioritize', { tasks });
export const getDailyCoaching = (data)                    => API.post('/ai/coach', data);
export const generateSchedule = (tasks,startTime,endTime) => API.post('/ai/schedule', { tasks, startTime, endTime });
export const processVoice     = (transcript)              => API.post('/ai/voice', { transcript });
