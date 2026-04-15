import { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { Task } from '@models';
import { getIO } from '@services';
import { catchAsync, ServerError } from '@utils';

const getTasks = catchAsync(async (req: Request, res: Response) => {
  const { status, priority, page, limit } = req.query;
  const filter: Record<string, unknown> = {};

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  // Member can only see own assigned or created tasks
  if (req.user?.role === 'member') {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    filter.$or = [{ assignedTo: userId }, { createdBy: userId }];
  }

  const pageInt = parseInt(page as string, 10) || 1;
  const limitInt = parseInt(limit as string, 10) || 10;

  const tasks = await Task.paginate(filter, {
    page: pageInt,
    limit: limitInt,
    populate: [
      { path: 'assignedTo', select: 'name email' },
      { path: 'createdBy', select: 'name email' },
    ],
    sort: { createdAt: -1 },
  });

  res.json({ success: true, data: tasks });
});

const createTask = catchAsync(async (req: Request, res: Response) => {
  const { title, description, status, priority, assignedTo, dueDate } = req.body;

  // Validate due date is current or future date
  if (dueDate) {
    const dueDateObj = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDateObj.setHours(0, 0, 0, 0);
    if (dueDateObj < today) {
      throw new ServerError('Due date must be today or a future date', httpStatus.BAD_REQUEST);
    }
  }

  // Member can only assign to self
  const taskAssignedTo = req.user?.role === 'member' ? req.user._id : assignedTo || req.user?._id;

  const task = await Task.create({
    title,
    description,
    status: status || 'todo',
    priority: priority || 'medium',
    assignedTo: taskAssignedTo,
    createdBy: req.user?._id,
    dueDate,
  });

  const populatedTask = await Task.findById(task._id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  // Emit socket event
  const io = getIO();
  console.log('[SOCKET] Emitting task:created', populatedTask);
  io.emit('task:created', { task: populatedTask });

  res.status(httpStatus.CREATED).json({ success: true, data: populatedTask });
});

const updateTask = catchAsync(async (req: Request, res: Response) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ServerError('Task not found', httpStatus.NOT_FOUND);
  }

  // Member can only update own tasks (assigned or created)
  if (
    req.user?.role === 'member' &&
    task.assignedTo?.toString() !== req.user._id.toString() &&
    task.createdBy?.toString() !== req.user._id.toString()
  ) {
    throw new ServerError(
      'Access denied. You can only update your own tasks.',
      httpStatus.FORBIDDEN,
    );
  }

  const { title, description, status, priority, assignedTo, dueDate } = req.body;

  // Member cannot reassign tasks
  if (req.user?.role === 'member' && assignedTo) {
    throw new ServerError('Access denied. You cannot reassign tasks.', httpStatus.FORBIDDEN);
  }

  const updatedTask = await Task.findByIdAndUpdate(
    req.params.id,
    { title, description, status, priority, assignedTo, dueDate },
    { new: true, runValidators: true },
  )
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  res.json({ success: true, data: updatedTask });
});

const deleteTask = catchAsync(async (req: Request, res: Response) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ServerError('Task not found', httpStatus.NOT_FOUND);
  }

  // Member can only delete own tasks (assigned or created)
  if (
    req.user?.role === 'member' &&
    task.assignedTo?.toString() !== req.user._id.toString() &&
    task.createdBy?.toString() !== req.user._id.toString()
  ) {
    throw new ServerError(
      'Access denied. You can only delete your own tasks.',
      httpStatus.FORBIDDEN,
    );
  }

  await Task.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Task deleted successfully' });
});

const updateTaskStatus = catchAsync(async (req: Request, res: Response) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ServerError('Task not found', httpStatus.NOT_FOUND);
  }

  // Member can only update own task status (assigned or created)
  if (
    req.user?.role === 'member' &&
    task.assignedTo?.toString() !== req.user._id.toString() &&
    task.createdBy?.toString() !== req.user._id.toString()
  ) {
    throw new ServerError(
      'Access denied. You can only update your own task status.',
      httpStatus.FORBIDDEN,
    );
  }

  const { status } = req.body;
  task.status = status;
  await task.save();

  const updatedTask = await Task.findById(task._id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  // Emit socket event
  const io = getIO();
  console.log('[SOCKET] Emitting task:statusUpdated', {
    taskId: task._id.toString(),
    title: task.title,
    newStatus: task.status,
    updatedBy: req.user?._id.toString(),
  });
  io.emit('task:statusUpdated', {
    taskId: task._id.toString(),
    title: task.title,
    newStatus: task.status,
    updatedBy: req.user?._id.toString(),
  });

  res.json({ success: true, data: updatedTask });
});

export { getTasks, createTask, updateTask, deleteTask, updateTaskStatus };
