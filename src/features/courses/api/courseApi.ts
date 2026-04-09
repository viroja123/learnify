import { apiClient } from '@/services/api/client';

export const CourseApi = {
  getCourses: async (page = 1, limit = 10, query = '') => {
    const response = await apiClient.get('/public/randomproducts', {
      params: { page, limit, query }
    });
    return response.data;
  },
  getInstructors: async (page = 1, limit = 10) => {
    const response = await apiClient.get('/public/randomusers', {
      params: { page, limit }
    });
    return response.data;
  }
};
