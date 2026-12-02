import api from './api';

export const tutorService = {
  async askTutor({ question, materialId, sessionId, promptMode = 'standard' }) {
    const response = await api.post('/tutor/ask', {
      question,
      material_id: materialId || null,
      session_id: sessionId || null,
      prompt_mode: promptMode,
    });
    return response.data;
  },

  async getSessions() {
    const response = await api.get('/chat/sessions');
    return response.data;
  },

  async createSession(title, materialId) {
    const response = await api.post('/chat/sessions', {
      title,
      material_id: materialId || null,
    });
    return response.data;
  },

  async getSessionDetail(sessionId) {
    const response = await api.get(`/chat/sessions/${sessionId}`);
    return response.data;
  },

  async deleteSession(sessionId) {
    const response = await api.delete(`/chat/sessions/${sessionId}`);
    return response.data;
  },
};
