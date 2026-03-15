import { useState } from 'react';
import axiosInstance from '../lib/axios.js';
import toast from 'react-hot-toast';

export function useGenerateEmail() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedData, setGeneratedData] = useState(null);
  const [error, setError] = useState(null);

  const generate = async (formData) => {
    setIsGenerating(true);
    setError(null);
    setGeneratedData(null);

    try {
      const { data } = await axiosInstance.post('/emails/generate', formData);
      setGeneratedData(data.data);
      toast.success('Email generated successfully!');
      return data.data;
    } catch (err) {
      console.error('Generation err:', err);
      // Handle Rate Limiting (429) specifically
      if (err.response?.status === 429) {
        const msg = 'You have reached the limit of 10 emails per hour. Please try again later.';
        setError(msg);
        toast.error(msg);
      } else {
        const msg = err.response?.data?.message || 'Failed to generate email. Please try again.';
        setError(msg);
        toast.error(msg);
      }
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generate,
    isGenerating,
    generatedData,
    error,
  };
}
