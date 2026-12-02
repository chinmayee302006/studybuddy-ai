import api from './api';

export const topicService = {
  async getTopicsByMaterial(materialId) {
    const response = await api.get(`/topics/material/${materialId}`);
    return response.data;
  },

  async getAllUserTopics() {
    const response = await api.get('/topics');
    return response.data;
  },
};
