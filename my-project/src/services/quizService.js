import api from "./api"

const quizService = {
  getAllQuizzes: () => api.get("/quizzes"),
  getQuizById: (id) => api.get(`/quizzes/${id}`),
  createQuiz: (quizData) => api.post("/quizzes", quizData),
  updateQuiz: (id, quizData) => api.put(`/quizzes/${id}`, quizData),
  deleteQuiz: (id) => api.delete(`/quizzes/${id}`),
  getAdminQuizzes: () => api.get("/quizzes/admin/my-quizzes"),
}

export default quizService
