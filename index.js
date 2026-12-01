import express from "express";
import connectDB from "./config/db.js";
// import viewRouter from "./routes/viewRouter.js";
import cors from "cors"
import authRouter from "./routes/authRouter.js";
import issueRouter from "./routes/issueRoutes.js";

import dotenv from "dotenv";
import { ensureDefaultAdmin } from "./utils/seedAdmin.js";
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
// app.set("view engine", "ejs");
// Routes
app.use("/api/auth", authRouter);
app.use("/api/issues", issueRouter);
const startServer = async () => {
  await connectDB();
  await ensureDefaultAdmin();
app.get("/", (req, res) => {
  res.send("Welcome to the Civic Issue and Maintenance Board API");
});
  const PORT = process.env.PORT || 5000;
 if(process.env.NODE_ENV !== "production"){
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    })
 }
};

startServer();

 export default app;