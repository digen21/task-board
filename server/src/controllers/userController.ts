import { User } from '@models';
import { catchAsync, ServerError } from '@utils';
import { Request, Response } from 'express';
import httpStatus from 'http-status';

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;

  const users = await User.paginate(
    {},
    {
      page,
      limit,
      select: '-password',
      sort: { createdAt: -1 },
    },
  );
  res.json({ success: true, data: users });
});

const createUser = catchAsync(async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    throw new ServerError('User already exists', httpStatus.BAD_REQUEST);
  }

  const user = await User.create({ name, email, password, role: role || 'member' });

  res.status(httpStatus.CREATED).json({
    success: true,
    data: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

export { getAllUsers, createUser };
