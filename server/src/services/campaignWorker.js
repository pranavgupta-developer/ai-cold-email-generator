import { Worker } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import Campaign from '../models/Campaign.js';
import Lead from '../models/Lead.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { generateOutreach } from './aiService.js';
import { OUTREACH_SYSTEM_PROMPT, buildOutreachPrompt } from './promptBuilder.js';

const generationWorker = new Worker(
  'outreach-generation',
  async (job) => {
    const { leadId, campaignId } = job.data;
    
    try {
      const lead = await Lead.findById(leadId);
      const campaign = await Campaign.findById(campaignId);
      const user = await User.findById(campaign.userId);
      
      if (!lead || !campaign || !user) {
        throw new Error('Missing data for generation');
      }

      lead.status = 'processing';
      await lead.save();

      const userPrompt = buildOutreachPrompt({
        userCompany: user.name, // Assuming name is company for now or we can refine
        userOffer: 'Premium AI solutions', // Fallback or fetch from settings
        userName: user.name,
        leadName: lead.name,
        leadTitle: lead.jobTitle,
        leadCompany: lead.company,
        leadIndustry: lead.industry,
        campaignPrompt: campaign.prompt,
        tone: campaign.tone,
        goal: campaign.goal,
      });

      const result = await generateOutreach(OUTREACH_SYSTEM_PROMPT, userPrompt);

      // Store message
      await Message.create({
        leadId,
        campaignId,
        emailSubject: result.email.subject,
        emailBody: result.email.body,
        linkedinMessage: result.linkedinMessage,
        followUps: result.followUps,
        status: 'generated',
      });

      lead.status = 'completed';
      await lead.save();

      // Update campaign stats
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { 'stats.processedLeads': 1 },
      });

      // Check if campaign is finished processing
      const remaining = await Lead.countDocuments({ campaignId, status: 'pending' });
      if (remaining === 0) {
        await Campaign.findByIdAndUpdate(campaignId, { status: 'active' });
      }

    } catch (err) {
      console.error(`❌ Error processing lead ${leadId}:`, err.message);
      await Lead.findByIdAndUpdate(leadId, { status: 'failed', error: err.message });
      throw err;
    }
  },
  { connection: redisConnection }
);

generationWorker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

generationWorker.on('failed', (job, err) => {
  console.log(`❌ Job ${job.id} failed: ${err.message}`);
});

export default generationWorker;
