import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { User } from '@models';
import { generateToken, catchAsync, ServerError } from '@utils';
import { env } from '@configs';

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const register = catchAsync(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ServerError('User already exists', httpStatus.BAD_REQUEST);
  }

  const user = await User.create({ name, email, password, role: 'member' });

  res.status(httpStatus.CREATED).json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    },
  });
});

const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });


  if (!user) {
    throw new ServerError('Invalid credentials', httpStatus.UNAUTHORIZED);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ServerError('Invalid credentials', httpStatus.UNAUTHORIZED);
  }

  const token = generateToken(user._id.toString(), user.role);

  res.cookie('accessToken', token, cookieOptions);

  res.json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    },
  });
});

export { register, login };
