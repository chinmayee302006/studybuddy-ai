import api from './api';

export const quizService = {
  /**
   * Fetch current quiz or auto-generate recommended 10-question quiz for material
   */
  async getQuiz(materialId, numQuestions = 10, difficulty = 'standard') {
    const response = await api.get(`/materials/${materialId}/quiz`, {
      params: { num_questions: numQuestions, difficulty }
    });
    return response.data;
  },

  /**
   * Explicitly synthesize a new quiz based on uploaded syllabus notes
   */
  async generateQuiz(materialId, numQuestions = 10, difficulty = 'standard') {
    const response = await api.post(`/materials/${materialId}/quiz/generate`, {
      num_questions: numQuestions,
      difficulty
    });
    return response.data;
  },

  /**
   * Submit student answers and obtain score and per-question evaluation
   */
  async submitQuiz(materialId, quizId, answers, mode = 'realtime') {
    const response = await api.post(`/materials/${materialId}/quiz/${quizId}/submit`, {
      answers,
      mode
    });
    return response.data;
  },

  /**
   * Get past quiz attempts for this material
   */
  async getAttempts(materialId) {
    const response = await api.get(`/materials/${materialId}/quiz/attempts`);
    return response.data;
  }
};

export default quizService;
