
import axios from "axios";

// Backend API URL
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Check API URL
console.log("Backend API URL:", API_BASE_URL);

// Create Axios instance
const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

// GET: Fetch all students
export const getStudents = async () => {
  const response = await API.get("/api/students/");
  return response.data;
};

// CREATE: Add student
export const createStudent = async (studentData) => {
  const response = await API.post("/api/students/", studentData);
  return response.data;
};

// UPDATE: Update student
export const updateStudent = async (studentId, studentData) => {
  const response = await API.patch(
    `/api/students/${studentId}`,
    studentData
  );

  return response.data;
};

// DELETE: Delete student
export const deleteStudent = async (studentId) => {
  const response = await API.delete(
    `/api/students/${studentId}`
  );

  return response.data;
};

// UPLOAD: Student image
export const uploadStudentImage = async (studentId, imageFile) => {
  const formData = new FormData();

  formData.append("image", imageFile);

  const response = await API.post(
    `/api/students/${studentId}/image`,
    formData
  );

  return response.data;
};

// Convert image path to full URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `${API_BASE_URL}${imagePath}`;
};
