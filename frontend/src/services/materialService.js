import api from './api';

export const materialService = {
  async uploadMaterial(file, title, onUploadProgress) {
    const formData = new FormData();
    formData.append('file', file);
    if (title) {
      formData.append('title', title);
    }
    const response = await api.post('/materials/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  },

  async getMaterials() {
    const response = await api.get('/materials');
    return response.data;
  },

  async getMaterial(id) {
    const response = await api.get(`/materials/${id}`);
    return response.data;
  },

  async getMaterialChunks(id) {
    const response = await api.get(`/materials/${id}/chunks`);
    return response.data;
  },

  async reprocessMaterial(id) {
    const response = await api.post(`/materials/${id}/process`);
    return response.data;
  },

  async deleteMaterial(id) {
    const response = await api.delete(`/materials/${id}`);
    return response.data;
  },
};

export default materialService;

