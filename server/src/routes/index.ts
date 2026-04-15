import { Router } from "express";
import authRoutes from "./authRoutes";
import userRoutes from "./userRoutes";
import taskRoutes from "./taskRoutes";

const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/tasks", taskRoutes);

export default routes;
