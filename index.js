import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRouter from "./routes/authRouter.js";
import issueRouter from "./routes/issueRoutes.js";
import { ensureDefaultAdmin } from "./utils/seedAdmin.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));



// Routes
app.use("/api/auth", authRouter);
app.use("/api/issues", issueRouter);

const startServer = async () => {
  try {
    await connectDB();
    await ensureDefaultAdmin();

    const PORT = process.env.PORT || 5000;
    if (!process.env.VERCEL && process.env.NODE_ENV !== "production") {
      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    }
  } catch (error) {
    console.error("Failed to initialize server:", error.message);
  }
};

app.get("/", (req, res) => {
  res.send("Welcome to the Civic Issue and Maintenance Board API");
});
startServer();

export default app;