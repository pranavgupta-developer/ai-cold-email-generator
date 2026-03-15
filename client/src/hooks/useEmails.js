import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../lib/axios.js';

export function useEmails(filters = {}) {
  return useQuery({
    queryKey: ['emails', filters],
    queryFn: async () => {
      // Build query string from filters object
      const queryParams = new URLSearchParams();
      
      if (filters.page) queryParams.append('page', filters.page);
      if (filters.tone) queryParams.append('tone', filters.tone);
      if (filters.goal) queryParams.append('goal', filters.goal);

      const { data } = await axiosInstance.get(`/emails?${queryParams.toString()}`);
      return data; // contains data.data (array), data.pagination
    },
    keepPreviousData: true, // Smoother pagination UX
  });
}
