import { useMutation } from '@tanstack/react-query';
import axiosInstance from '../lib/axios.js';
import toast from 'react-hot-toast';

export function useGenerateFollowUps() {
  const { mutateAsync: generateFollowUps, isPending: isGenerating } = useMutation({
    mutationFn: async (payload) => {
      // payload: { originalSubject, originalBody, tone, emailGoal }
      const { data } = await axiosInstance.post('/emails/generate-followups', payload);
      return data.data; // The array of 3 emails
    },
    onSuccess: () => {
      toast.success('Drip sequence generated successfully!');
    },
    onError: (err) => {
      console.error('Follow-up generation error:', err);
      // Handle Rate Limiting (429) specifically
      if (err.response?.status === 429) {
        toast.error('You have reached the limit of 10 generations per hour. Please try again later.');
      } else {
        const msg = err.response?.data?.message || 'Failed to generate follow-ups. Please try again.';
        toast.error(msg);
      }
    },
  });

  return { generateFollowUps, isGenerating };
}
