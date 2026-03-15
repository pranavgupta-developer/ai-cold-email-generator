import { SYSTEM_PROMPT, buildEmailPrompt, FOLLOW_UP_SYSTEM_PROMPT, buildFollowUpPrompt } from '../services/promptBuilder.js';

describe('promptBuilder', () => {
  const mockData = {
    senderName: 'John Doe',
    senderCompany: 'ACME Corp',
    senderOffer: 'High-quality widgets',
    recipientName: 'Jane Smith',
    recipientTitle: 'CEO',
    recipientCompany: 'Global Inc',
    recipientIndustry: 'Manufacturing',
    emailGoal: 'book_a_call',
    tone: 'formal',
    recipientContext: 'Met at at a conference last month.'
  };

  test('SYSTEM_PROMPT is defined', () => {
    expect(SYSTEM_PROMPT).toBeDefined();
    expect(typeof SYSTEM_PROMPT).toBe('string');
  });

  test('buildEmailPrompt creates a string with all data', () => {
    const prompt = buildEmailPrompt(mockData);
    expect(prompt).toContain('John Doe');
    expect(prompt).toContain('ACME Corp');
    expect(prompt).toContain('Jane Smith');
    expect(prompt).toContain('Global Inc');
    expect(prompt).toContain('book_a_call');
    expect(prompt).toContain('formal');
    expect(prompt).toContain('Met at at a conference');
  });

  test('FOLLOW_UP_SYSTEM_PROMPT is defined', () => {
    expect(FOLLOW_UP_SYSTEM_PROMPT).toBeDefined();
    expect(typeof FOLLOW_UP_SYSTEM_PROMPT).toBe('string');
  });

  test('buildFollowUpPrompt creates a string for sequences', () => {
    const followUpData = {
      originalSubject: 'Hello from John',
      originalBody: 'Let us chat about widgets.',
      tone: 'conversational',
      emailGoal: 'book_a_call'
    };
    const prompt = buildFollowUpPrompt(followUpData);
    expect(prompt).toContain('Hello from John');
    expect(prompt).toContain('conversational');
  });
});
