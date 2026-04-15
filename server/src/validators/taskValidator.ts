import Joi from 'joi';

export const taskSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().trim().required().messages({
      'any.required': 'Title is required',
      'string.empty': 'Title is required',
    }),
    description: Joi.string().trim().allow('').optional(),
    status: Joi.string().valid('todo', 'in-progress', 'done').optional(),
    priority: Joi.string().valid('low', 'medium', 'high').optional(),
    assignedTo: Joi.string().hex().length(24).optional().messages({
      'string.hex': 'Invalid user ID format',
      'string.length': 'Invalid user ID format',
    }),
    createdBy: Joi.string().hex().length(24).optional().messages({
      'string.hex': 'Invalid user ID format',
      'string.length': 'Invalid user ID format',
    }),
    dueDate: Joi.date().optional(),
  }),
});

export const updateTaskSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'any.required': 'Task ID is required',
    }),
  }),
  body: Joi.object({
    title: Joi.string().trim().optional(),
    description: Joi.string().trim().allow('').optional(),
    status: Joi.string().valid('todo', 'in-progress', 'done').optional(),
    priority: Joi.string().valid('low', 'medium', 'high').optional(),
    assignedTo: Joi.string().hex().length(24).optional(),
    createdBy: Joi.string().hex().length(24).optional(),
    dueDate: Joi.date().optional(),
  }),
});

export const taskStatusSchema = Joi.object({
  body: Joi.object({
    status: Joi.string().valid('todo', 'in-progress', 'done').required().messages({
      'any.required': 'Status is required',
      'any.only': 'Invalid status value',
    }),
  }),
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'any.required': 'Task ID is required',
    }),
  }),
});

export const taskIdSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'any.required': 'Task ID is required',
    }),
  }),
});

export const getTasksSchema = Joi.object({
  query: Joi.object({
    status: Joi.string().valid('todo', 'in-progress', 'done').optional(),
    priority: Joi.string().valid('low', 'medium', 'high').optional(),
    search: Joi.string().optional(),
  }),
});
