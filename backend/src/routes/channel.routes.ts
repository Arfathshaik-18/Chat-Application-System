import { Router } from "express";
import { createAndSaveChannel, getChannelMemberControllers, getAllChannels, getChannelById, joinChannel, leaveChannelController, getChannelMessagesController, addMembersController, removeMemberController } from "../controllers/channel.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router()

router.post('/channels', authenticateToken, createAndSaveChannel);
router.post('/channels/:channelId/join', authenticateToken, joinChannel);
router.post('/channels/:channelId/members', authenticateToken, addMembersController);
router.delete('/channels/:channelId/leave', authenticateToken, leaveChannelController);
router.delete('/channels/:channelId/members/:userId', authenticateToken, removeMemberController);
router.get('/channels/:channelId/messages', authenticateToken, getChannelMessagesController);
router.get('/channels', getAllChannels);
router.get('/channels/:channelId/members', getChannelMemberControllers);
router.get('/channels/:channelId', getChannelById);

export default router