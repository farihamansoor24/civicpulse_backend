import Issue from "../models/Issue.js";

const SAMPLE_ISSUES = [
  {
    title: "Broken main water pipeline flooding street",
    category: "Water & Power",
    severity: "High",
    location: "Block 13-D, Gulshan-e-Iqbal",
    status: "Open",
    upvotes: 24,
  },
  {
    title: "Deep pothole near school drop-off lane",
    category: "Road & Traffic",
    severity: "High",
    location: "Shahrah-e-Faisal Service Road",
    status: "Open",
    upvotes: 18,
  },
  {
    title: "Overflowing garbage bin near park gate",
    category: "Sanitation",
    severity: "Medium",
    location: "Phase 5 Park Entrance, DHA",
    status: "Open",
    upvotes: 11,
  },
  {
    title: "Streetlights flickering along pedestrian path",
    category: "Safety",
    severity: "High",
    location: "Nazimabad Block 2 Main Lane",
    status: "In Progress",
    upvotes: 19,
  },
  {
    title: "Storm drain blockage after morning wash",
    category: "Water & Power",
    severity: "Medium",
    location: "PECHS Block 6, Near Nursery",
    status: "In Progress",
    upvotes: 9,
  },
  {
    title: "Faded zebra crossing paint at intersection",
    category: "Road & Traffic",
    severity: "Low",
    location: "North Nazimabad Roundabout",
    status: "Resolved",
    upvotes: 7,
  },
];

// GET /api/issues
export const getIssues = async (req, res, next) => {
  try {
    const { category, severity, status } = req.query;
    const filter = {};

    if (category && category !== "All") filter.category = category;
    if (severity && severity !== "All") filter.severity = severity;
    if (status && status !== "All") filter.status = status;

    const issues = await Issue.find(filter)
      .populate("createdBy", "name")
      .sort({ upvotes: -1, createdAt: -1 });

    res.status(200).json(issues);
  } catch (error) {
    next(error);
  }
};

// POST /api/issues
export const createIssue = async (req, res, next) => {
  try {
    const { title, category, severity, location } = req.body;

    if (!title || !location) {
      res.status(400);
      throw new Error("Title and location are required");
    }

    const issue = await Issue.create({
      title,
      category: category || "Road & Traffic",
      severity: severity || "Medium",
      location,
      status: "Open",
      upvotes: 1,
      createdBy: req.user._id,
    });

    const populatedIssue = await issue.populate("createdBy", "name");
    res.status(201).json(populatedIssue);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/issues/:id/upvote (Authenticated Citizen or Admin)
export const upvoteIssue = async (req, res, next) => {
  try {
    if (req.user?.role !== "citizen") {
      return res.status(403).json({
        success: false,
        message: "Only citizens can upvote issues",
      });
    }
const issue = await Issue.findByIdAndUpdate(
  req.params.id,
  { $inc: { upvotes: 1 } },
  { returnDocument: "after", runValidators: true }
);
    if (!issue) {
      res.status(404);
      throw new Error("Issue not found");
    }

    res.status(200).json(issue);
  } catch (error) {
    next(error);
  }
};
// PATCH /api/issues/:id (Owner or Admin)
export const updateIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      res.status(404);
      throw new Error("Issue not found");
    }

    const isOwner = issue.createdBy?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own reported issue",
      });
    }

    const { title, category, severity, location } = req.body;
    if (title !== undefined) issue.title = title.trim();
    if (category !== undefined) issue.category = category;
    if (severity !== undefined) issue.severity = severity;
    if (location !== undefined) issue.location = location.trim();

    await issue.save();
    const updated = await issue.populate("createdBy", "name");

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};
// PATCH /api/issues/:id/status (Admin only)
export const updateIssueStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Open", "In Progress", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      res.status(400);
      throw new Error("Invalid status value");
    }

    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!issue) {
      res.status(404);
      throw new Error("Issue not found");
    }

    res.status(200).json(issue);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/issues/:id (Admin only)
export const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);

    if (!issue) {
      res.status(404);
      throw new Error("Issue not found");
    }

    res.status(200).json({ message: "Issue deleted", id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// POST /api/issues/seed (Admin only - inserts sample issues if empty or adds demo set)
export const seedIssues = async (req, res, next) => {
  try {
    const created = await Issue.insertMany(SAMPLE_ISSUES);
    res.status(201).json({ message: "Demo issues seeded", count: created.length, issues: created });
  } catch (error) {
    next(error);
  }
};