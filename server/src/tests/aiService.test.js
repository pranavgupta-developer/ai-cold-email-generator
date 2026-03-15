import { jest } from '@jest/globals';

// 1. Mock the modules BEFORE importing the service
jest.unstable_mockModule('@anthropic-ai/sdk', () => ({
  Anthropic: jest.fn().mockImplementation(() => ({
    messages: { create: jest.fn() }
  }))
}));

jest.unstable_mockModule('openai', () => ({
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: { create: jest.fn() }
    }
  }))
}));

jest.unstable_mockModule('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockImplementation(() => ({
      generateContent: jest.fn()
    }))
  }))
}));

// 2. Dynamically import the service
// We need to re-import in the test if we want to change env, but aiService loads env once.
// For now, let's just verify the unified structure.
const { generateEmail, generateFollowUps } = await import('../services/aiService.js');

describe('aiService Unified Engine', () => {
  test('generateEmail is defined', () => {
    expect(generateEmail).toBeDefined();
  });

  test('generateFollowUps is defined', () => {
    expect(generateFollowUps).toBeDefined();
  });
});
