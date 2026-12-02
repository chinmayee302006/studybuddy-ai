import api from './api';

export const plannerService = {
  async getStudyPlan(materialId, pace = 'balanced') {
    const response = await api.get(`/materials/${materialId}/plan`, {
      params: { pace }
    });
    return response.data;
  },

  async generateStudyPlan(materialId, pace = 'balanced') {
    const response = await api.post(`/materials/${materialId}/plan/generate`, {
      pace
    });
    return response.data;
  },

  async updateStepProgress(materialId, stepNumber, completed) {
    const response = await api.put(`/materials/${materialId}/plan/steps/${stepNumber}`, {
      completed
    });
    return response.data;
  }
};

export default plannerService;
