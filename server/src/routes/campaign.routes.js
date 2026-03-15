import express from 'express';
import multer from 'multer';
import * as campaignController from '../controllers/campaign.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// All routes are protected
router.use(protect);

router.post('/', campaignController.createCampaign);
router.get('/', campaignController.listCampaigns);
router.get('/:id', campaignController.getCampaign);
router.get('/:id/leads', campaignController.listLeads);
router.post('/:campaignId/leads', upload.single('file'), campaignController.uploadLeads);

export default router;
