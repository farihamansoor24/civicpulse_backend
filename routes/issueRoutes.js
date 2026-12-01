import express from "express";
import {
  getIssues,
  createIssue,
  upvoteIssue,
  updateIssueStatus,
  deleteIssue,
  seedIssues,
  updateIssue,
} from "../controllers/issueController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getIssues);
router.post("/", protect, createIssue);
router.post("/seed", protect, authorize("admin"), seedIssues);
router.patch("/:id/upvote", protect, upvoteIssue);
router.patch("/:id/status", protect, authorize("admin"), updateIssueStatus);
router.patch("/:id", protect, updateIssue);
router.delete("/:id", protect, authorize("admin"), deleteIssue);

export default router;