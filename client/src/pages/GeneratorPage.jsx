import { useState } from 'react';
import { EmailForm } from '../components/generator/EmailForm.jsx';
import { EmailOutput } from '../components/generator/EmailOutput.jsx';
import { useGenerateEmail } from '../hooks/useGenerateEmail.js';

export default function GeneratorPage() {
  const { generate, isGenerating, generatedData } = useGenerateEmail();
  const [lastSubmittedData, setLastSubmittedData] = useState(null);

  const handleGenerate = async (data) => {
    try {
      setLastSubmittedData(data); // Store for the "Save to History" button
      await generate(data);
    } catch {
      // Error handled by the hook toast
    }
  };

  return (
    <div className="flex flex-col font-sans">

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            New Cold Email
          </h1>
          <p className="text-slate-400">
            Fill in the details below and let AI craft a highly-personalized, high-converting email.
          </p>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-5 xl:col-span-4 h-full">
            <EmailForm onSubmit={handleGenerate} isGenerating={isGenerating} />
          </div>

          {/* Right Column: AI Output */}
          <div className="lg:col-span-7 xl:col-span-8 lg:sticky lg:top-24">
            <EmailOutput 
              data={generatedData} 
              isGenerating={isGenerating} 
              generatorInputs={lastSubmittedData}
            />
          </div>

        </div>
      </main>
    </div>
  );
}
