import { Anthropic } from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

// Initialize Clients
const isPlaceholder = (key) => !key || key.includes('test-key') || key.includes('your-') || key.includes('ignore');

const clients = {
  claude: (!isPlaceholder(env.CLAUDE_API_KEY)) ? new Anthropic({ apiKey: env.CLAUDE_API_KEY }) : null,
  openai: (!isPlaceholder(env.OPENAI_API_KEY)) ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null,
  gemini: (!isPlaceholder(env.GEMINI_API_KEY)) ? new GoogleGenerativeAI(env.GEMINI_API_KEY) : null,
};

/**
 * Unified generation entry point
 */
export async function generateEmail(systemPrompt, userPrompt) {
  const provider = getAvailableProvider();

  if (provider === 'claude') return generateWithClaude(systemPrompt, userPrompt);
  if (provider === 'openai') return generateWithOpenAI(systemPrompt, userPrompt);
  if (provider === 'gemini') return generateWithGemini(systemPrompt, userPrompt);

  throw new Error('No AI provider configured. Please check your .env file.');
}

/**
 * Unified outreach package generation (Email + LinkedIn + Follow-ups)
 */
export async function generateOutreach(systemPrompt, userPrompt) {
  const provider = getAvailableProvider();

  if (provider === 'claude') return generateWithClaude(systemPrompt, userPrompt);
  if (provider === 'openai') return generateWithOpenAI(systemPrompt, userPrompt);
  if (provider === 'gemini') return generateWithGemini(systemPrompt, userPrompt);

  throw new Error('No AI provider configured. Please check your .env file.');
}

/**
 * Unified follow-up sequence generation
 */
export async function generateFollowUps(systemPrompt, userPrompt) {
  const provider = getAvailableProvider();

  if (provider === 'claude') return _generateFollowUpsWithClaude(systemPrompt, userPrompt);
  if (provider === 'openai') return generateFollowUpsWithOpenAI(systemPrompt, userPrompt);
  if (provider === 'gemini') return generateFollowUpsWithGemini(systemPrompt, userPrompt);

  throw new Error('No AI provider configured. Please check your .env file.');
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getAvailableProvider() {
  if (clients.claude) return 'claude';
  if (clients.openai) return 'openai';
  if (clients.gemini) return 'gemini';
  return null;
}

function extractJSON(text, isArray = false) {
  const pattern = isArray ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
  const match = text.match(pattern);
  if (!match) throw new Error('Failed to parse AI response as JSON');
  return JSON.parse(match[0]);
}

// ─── Claude Implementation ────────────────────────────────────────────────────

async function generateWithClaude(systemPrompt, userPrompt) {
  const msg = await clients.claude.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1200,
    temperature: 0.7,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  return extractJSON(msg.content[0].text);
}

async function _generateFollowUpsWithClaude(systemPrompt, userPrompt) {
  const msg = await clients.claude.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1500,
    temperature: 0.7,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  return extractJSON(msg.content[0].text, true);
}

// ─── OpenAI Implementation ────────────────────────────────────────────────────

async function generateWithOpenAI(systemPrompt, userPrompt) {
  const response = await clients.openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
  });

  return JSON.parse(response.choices[0].message.content);
}

async function generateFollowUpsWithOpenAI(systemPrompt, userPrompt) {
  const response = await clients.openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
  });

  const parsed = JSON.parse(response.choices[0].message.content);
  // OpenAI JSON mode often returns { "followUps": [...] } or similar if the prompt isn't strict
  // We'll normalize if it's an object with an array instead of a direct array
  return Array.isArray(parsed) ? parsed : (parsed.followUps || Object.values(parsed)[0]);
}

// ─── Gemini Implementation ────────────────────────────────────────────────────

async function generateWithGemini(systemPrompt, userPrompt) {
  const model = clients.gemini.getGenerativeModel({ model: 'gemini-pro' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}\n\nIMPORTANT: Output ONLY valid JSON.` }] }],
  });

  return extractJSON(result.response.text());
}

async function generateFollowUpsWithGemini(systemPrompt, userPrompt) {
  const model = clients.gemini.getGenerativeModel({ model: 'gemini-pro' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}\n\nIMPORTANT: Output ONLY valid JSON array.` }] }],
  });

  return extractJSON(result.response.text(), true);
}

// Legacy aliases for backward compatibility if needed, though we will update controller
export const generateEmailWithClaude = generateEmail;
export const generateFollowUpsWithClaude = generateFollowUps;
