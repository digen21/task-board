import { Router } from "express";
import { getTasks, createTask, updateTask, deleteTask, updateTaskStatus } from "@controllers";
import { isAuth, validate } from "@middlewares";
import { taskSchema, updateTaskSchema, taskStatusSchema, taskIdSchema, getTasksSchema } from "@validators";

const router = Router();

router.get("/", isAuth, validate(getTasksSchema), getTasks);
router.post("/", isAuth, validate(taskSchema), createTask);
router.put("/:id", isAuth, validate(updateTaskSchema), updateTask);
router.delete("/:id", isAuth, validate(taskIdSchema), deleteTask);
router.patch("/:id/status", isAuth, validate(taskStatusSchema), updateTaskStatus);

export default router;
