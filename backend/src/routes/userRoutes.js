import express from "express";
import validateUsername from "../middleware/validateUsername.js";
import { createOrGetUser } from "../controllers/userController.js";
import { create } from "domain";

const router = express.Router();

router.post("/", validateUsername, createOrGetUser);

export default router;
