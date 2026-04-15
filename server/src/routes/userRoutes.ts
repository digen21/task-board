import { Router } from 'express';
import { getAllUsers, createUser } from '@controllers';
import { isAuth, isAdmin, validate } from '@middlewares';
import { getUsersSchema, createUserSchema } from '@validators';

const router = Router();

router.get('/', isAuth, isAdmin, validate(getUsersSchema), getAllUsers);
router.post('/', isAuth, isAdmin, validate(createUserSchema), createUser);

export default router;
