import axios from "axios";

// Create a configured axios instance
const api = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 5000, // 5 second timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// Add error handling interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK") {
      console.error("Network error - is the backend running?");
      alert(
        "Cannot connect to server. Please check your network and ensure the backend is running.",
      );
    }
    return Promise.reject(error);
  },
);

const API_URL = "http://localhost:8080/api/groups";

interface Group {
  id: number;
  group_number: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export const getGroups = async (): Promise<Group[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createGroup = async (name: string) => {
  try {
    const response = await axios.post(
      API_URL,
      {
        name,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error details:", error);
    throw error;
  }
};

export const updateGroup = async (id: number, name: string): Promise<Group> => {
  const response = await axios.put(`${API_URL}/${id}`, { name });
  return response.data;
};

export const deleteGroup = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
