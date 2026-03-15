import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axios.js';
import toast from 'react-hot-toast';

export function useSaveEmail() {
  const queryClient = useQueryClient();

  const { mutateAsync: saveEmail, isPending: isSaving } = useMutation({
    mutationFn: async (emailData) => {
      const { data } = await axiosInstance.post('/emails', emailData);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Email saved to history!');
      // Invalidate the emails query so the dashboard automatically fetches the new email
      queryClient.invalidateQueries({ queryKey: ['emails'] });
    },
    onError: (err) => {
      console.error('Save email error:', err);
      const msg = err.response?.data?.message || 'Failed to save email to history.';
      toast.error(msg);
    },
  });

  return { saveEmail, isSaving };
}
