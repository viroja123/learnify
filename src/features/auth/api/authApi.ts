import { apiClient } from '@/services/api/client';

export const AuthApi = {
  login: async (username: string, password: string) => {
    // Note: Freeapi standard uses json.
    const response = await apiClient.post('/users/login', { username, password });
    return response.data;
  },
  register: async (data: any) => {
    const response = await apiClient.post('/users/register', data);
    return response.data;
  }
};
