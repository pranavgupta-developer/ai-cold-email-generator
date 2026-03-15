import { z } from 'zod';
import { parse } from 'csv-parse/sync';
import Campaign from '../models/Campaign.js';
import Lead from '../models/Lead.js';
import { generationQueue } from '../services/queue.service.js';

const createCampaignSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  prompt: z.string().min(10, 'Outreach strategy prompt is required'),
  tone: z.enum(['formal', 'conversational', 'bold', 'empathetic', 'humorous']).default('conversational'),
  goal: z.enum(['book_a_call', 'share_resource', 'ask_feedback', 'pitch_offer', 'recruit', 'custom']).default('book_a_call'),
});

/**
 * Create a new outreach campaign
 */
export async function createCampaign(req, res, next) {
  try {
    const validatedData = createCampaignSchema.parse(req.body);
    
    const campaign = await Campaign.create({
      ...validatedData,
      userId: req.user._id,
      status: 'draft',
    });

    res.status(201).json({
      success: true,
      data: campaign,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Upload lead list (CSV) and start processing
 */
export async function uploadLeads(req, res, next) {
  try {
    const { campaignId } = req.params;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a CSV file' });
    }

    const campaign = await Campaign.findOne({ _id: campaignId, userId: req.user._id });
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Parse CSV
    const csvData = req.file.buffer.toString();
    const records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (records.length === 0) {
      return res.status(400).json({ success: false, message: 'CSV file is empty' });
    }

    // Create leads in bulk
    const leads = records.map((record) => ({
      campaignId,
      name: record.name || record.Name || 'Unknown',
      email: record.email || record.Email,
      company: record.company || record.Company,
      jobTitle: record.job_title || record.role || record['Job Title'],
      linkedinUrl: record.linkedin_url || record.LinkedIn,
      industry: record.industry || record.Industry,
      additionalData: record,
    }));

    const createdLeads = await Lead.insertMany(leads);

    // Update campaign stats
    campaign.stats.totalLeads = createdLeads.length;
    campaign.status = 'processing';
    await campaign.save();

    // Add to generation queue
    const jobs = createdLeads.map((lead) => ({
      name: `process-lead-${lead._id}`,
      data: { leadId: lead._id, campaignId: campaign._id },
    }));

    await generationQueue.addBulk(jobs);

    res.json({
      success: true,
      message: `Successfully uploaded ${createdLeads.length} leads. Processing started.`,
      campaign,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get campaign status and overview
 */
export async function getCampaign(req, res, next) {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, userId: req.user._id });
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    res.json({
      success: true,
      data: campaign,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List all campaigns for the user
 */
export async function listCampaigns(req, res, next) {
  try {
    const campaigns = await Campaign.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: campaigns,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List leads for a campaign
 */
export async function listLeads(req, res, next) {
  try {
    const { id } = req.params;
    const leads = await Lead.find({ campaignId: id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: leads,
    });
  } catch (err) {
    next(err);
  }
}
