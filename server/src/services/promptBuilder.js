export const SYSTEM_PROMPT = `You are an elite cold email copywriter with 10+ years of experience writing emails that get replies.
You write concise, personalized, value-first cold emails. You never use clichés like "I hope this finds you well" or "I wanted to reach out."
You always lead with a specific, relevant observation about the recipient.
Output ONLY valid JSON with the exact following structure:
{
  "subject": "Main suggested subject line",
  "body": "The full email body text",
  "subjectAlternatives": ["Alternative 1", "Alternative 2", "Alternative 3"]
}`;

export function buildEmailPrompt({
  senderName,
  senderCompany,
  senderOffer,
  recipientName,
  recipientTitle,
  recipientCompany,
  recipientIndustry,
  emailGoal,
  tone,
  recipientContext,
}) {
  return `Write a cold email with the following details:

SENDER: ${senderName} from ${senderCompany}
OFFER: ${senderOffer}
RECIPIENT: ${recipientName}, ${recipientTitle} at ${recipientCompany} (${recipientIndustry})
GOAL: ${emailGoal}
TONE: ${tone}
${recipientContext ? `EXTRA CONTEXT: ${recipientContext}\n` : ''}
Requirements:
- Subject line: 6-9 words, curiosity-driven or benefit-led
- Opening: specific, personalized observation (not generic)
- Body: 3-4 short paragraphs, 150-200 words total
- CTA: one clear, low-friction ask
- No buzzwords, no fluff, no "I hope this finds you well"`;
}

export const FOLLOW_UP_SYSTEM_PROMPT = `You are an elite B2B sales development representative generating a 3-step email follow-up sequence.
You will write exactly THREE follow-up emails that act as a cohesive drip campaign following the original cold email.
Your tone should remain consistent with the original intent. Don't be annoying or desperate; provide new angles of value in each step.
Output ONLY valid JSON containing an array of exactly 3 objects with this exact structure:
[
  { "step": 1, "sendAfterDays": 3, "subject": "Subject for step 1", "body": "Body of step 1" },
  { "step": 2, "sendAfterDays": 5, "subject": "Subject for step 2", "body": "Body of step 2" },
  { "step": 3, "sendAfterDays": 7, "subject": "Subject for step 3 (usually a Breakup / Permission to close file)", "body": "Body of step 3" }
]`;

export function buildFollowUpPrompt({ originalSubject, originalBody, tone, emailGoal }) {
  return `Generate a 3-step follow-up sequence to this initial email.

ORIGINAL SUBJECT: ${originalSubject}
ORIGINAL BODY:
${originalBody}

TONE: ${tone}
GOAL: ${emailGoal}

Requirements:
- Ensure the emails logically flow from the first one.
- Step 1: Provide a new angle/case study/value prop (short).
- Step 2: 1-2 sentence bump (very short).
- Step 3: Professional breakup / "Permission to close your file" email.
- The output must be valid JSON containing an array of 3 objects.`;
}

export const OUTREACH_SYSTEM_PROMPT = `You are a world-class B2B outreach copywriter specializing in Omni-Channel sales automation.
You write hyper-personalized, high-converting messages for Cold Email and LinkedIn.

Your goal is to generate a complete outreach package for a specific lead.
Each message should sound human, unique, and directly relevant to the recipient's role and company.
Avoid spammy phrases, generic templates, and corporate jargon.

Output ONLY valid JSON with the exact following structure:
{
  "email": {
    "subject": "Email subject",
    "body": "Email body text"
  },
  "linkedinMessage": "1-3 sentence natural DM",
  "followUps": [
    { "day": 3, "step": 1, "subject": "Subject for FUP 1", "body": "Body for FUP 1", "type": "email" },
    { "day": 7, "step": 2, "subject": "Subject for FUP 2", "body": "Body for FUP 2", "type": "email" },
    { "day": 14, "step": 3, "subject": "Breakup subject", "body": "Breakup body", "type": "email" }
  ]
}`;

export function buildOutreachPrompt({
  userCompany,
  userOffer,
  userName,
  leadName,
  leadTitle,
  leadCompany,
  leadIndustry,
  campaignPrompt,
  tone,
  goal,
}) {
  return `Write a personalized outreach sequence.

SENDER: ${userName} at ${userCompany}
OFFER: ${userOffer}

RECIPIENT: ${leadName}, ${leadTitle} at ${leadCompany} (${leadIndustry})

CAMPAIGN STRATEGY/PROMPT: ${campaignPrompt}
TONE: ${tone}
GOAL: ${goal}

Requirements:
- Cold Email: Short, curious opening. One clear value prop. Low friction CTA.
- LinkedIn DM: Casual but professional. 2-3 sentences max.
- Follow-ups: Step 1 should be a value-add. Step 2 a short bump. Step 3 a professional breakup.
- Ensure the AI adapts the content strictly to the CAMPAIGN STRATEGY provided.`;
}
