import { Router } from "express";
import { register, login } from "@controllers";
import { validate, authLimiter } from "@middlewares";
import { registerSchema, loginSchema } from "@validators";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);

export default router;
