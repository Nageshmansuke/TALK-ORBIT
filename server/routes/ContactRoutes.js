import { Router } from "express";
import {
  getAllContacts,
  searchContacts,
  getContactsForList,
  sendFriendRequest,
  respondFriendRequest,
  removeFriend,
  blockUser,
  unblockUser,
  getFriends,
  getFriendRequests,
  getSuggestedFriends,
  manageChatMeta,
} from "../controllers/ContacsControllers.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const contactsRoutes = Router();

contactsRoutes.post("/search", verifyToken, searchContacts);
contactsRoutes.get("/all-contacts", verifyToken, getAllContacts);
contactsRoutes.get("/get-contacts-for-list", verifyToken, getContactsForList);
contactsRoutes.post("/friend-request", verifyToken, sendFriendRequest);
contactsRoutes.post("/friend-request/respond", verifyToken, respondFriendRequest);
contactsRoutes.delete("/friends/:userId", verifyToken, removeFriend);
contactsRoutes.get("/friends", verifyToken, getFriends);
contactsRoutes.get("/friend-requests", verifyToken, getFriendRequests);
contactsRoutes.get("/suggestions", verifyToken, getSuggestedFriends);
contactsRoutes.post("/block/:userId", verifyToken, blockUser);
contactsRoutes.delete("/block/:userId", verifyToken, unblockUser);
contactsRoutes.post("/chat-meta", verifyToken, manageChatMeta);

export default contactsRoutes;
