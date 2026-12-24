import express from "express";
import { askChatbot } from "../controller/chatbotController.js";

const route = express.Router();

route.post("/chat", askChatbot);

export default route;
