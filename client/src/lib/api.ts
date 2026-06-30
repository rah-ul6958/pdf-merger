import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }

    if (error.response?.data instanceof Blob && error.response.data.type === "application/json") {
      try {
        const text = await error.response.data.text();
        const json = JSON.parse(text);
        error.message = json.message || "An error occurred";
      } catch {
        // keep original error message
      }
    }

    return Promise.reject(error);
  }
);

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  plan?: string;
  createdAt: string;
}

export interface FileItem {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  userId: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>("/auth/login", { email, password }),

  register: (name: string, email: string, password: string) =>
    api.post<AuthResponse>("/auth/register", { name, email, password }),

  sendRegisterOtp: (email: string, password: string, name: string) =>
    api.post("/auth/send-register-otp", { email, password, name }),

  verifyRegisterOtp: (email: string, code: string, name: string, password: string) =>
    api.post<AuthResponse>("/auth/verify-register-otp", { email, code, name, password }),

  sendLoginOtp: (email: string, password: string) =>
    api.post("/auth/send-login-otp", { email, password }),

  verifyLoginOtp: (email: string, code: string) =>
    api.post<AuthResponse>("/auth/verify-login-otp", { email, code }),

  googleLogin: (credential: string) =>
    api.post<AuthResponse>("/auth/google", { credential }),

  getMe: () => api.get<{ user: User }>("/auth/me"),
};

export const fileAPI = {
  upload: (formData: FormData) =>
    api.post<{ file: FileItem }>("/files/upload", formData),

  getFiles: () => api.get<{ files: FileItem[] }>("/files"),
  deleteFile: (id: string) => api.delete(`/files/${id}`),
  downloadFile: (id: string) =>
    api.get(`/files/${id}/download`, { responseType: "blob" }),
};

export const toolsAPI = {
  mergePdfs: (formData: FormData) =>
    api.post("/tools/merge", formData, { responseType: "blob" }),

  splitPdf: (formData: FormData) =>
    api.post("/tools/split", formData, { responseType: "blob" }),

  compressPdf: (formData: FormData) =>
    api.post("/tools/compress", formData, { responseType: "blob" }),

  pdfToWord: (formData: FormData) =>
    api.post("/tools/pdf-to-word", formData, { responseType: "blob" }),

  wordToPdf: (formData: FormData) =>
    api.post("/tools/word-to-pdf", formData, { responseType: "blob" }),

  jpgToPdf: (formData: FormData) =>
    api.post("/tools/jpg-to-pdf", formData, { responseType: "blob" }),

  pdfToJpg: (formData: FormData) =>
    api.post("/tools/pdf-to-jpg", formData, { responseType: "blob" }),

  rotatePdf: (formData: FormData) =>
    api.post("/tools/rotate", formData, { responseType: "blob" }),

  protectPdf: (formData: FormData) =>
    api.post("/tools/protect", formData, { responseType: "blob" }),

  unlockPdf: (formData: FormData) =>
    api.post("/tools/unlock", formData, { responseType: "blob" }),

  addWatermark: (formData: FormData) =>
    api.post("/tools/watermark", formData, { responseType: "blob" }),

  extractText: (formData: FormData) =>
    api.post("/tools/extract-text", formData),

  deletePages: (formData: FormData) =>
    api.post("/tools/delete-pages", formData, { responseType: "blob" }),

  rearrangePages: (formData: FormData) =>
    api.post("/tools/rearrange", formData, { responseType: "blob" }),
};

export default api;
