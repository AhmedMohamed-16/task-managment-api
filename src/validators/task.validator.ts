import { z } from 'zod';
import { TASK_STATUSES, TASK_PRIORITIES } from '@models/task.model';
import { paginationQuerySchema } from './common.validator';

const projectIdParam = z.object({ projectId: z.coerce.number().int().positive() });

export const createTaskSchema = z.object({
  params: projectIdParam,
  body: z.object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    dueDate: z.coerce.date().optional()
  })
});

export const updateTaskSchema = z.object({
  params: projectIdParam.extend({ id: z.coerce.number().int().positive() }),
  body: z
    .object({
      title: z.string().trim().min(3).max(150).optional(),
      description: z.string().trim().max(2000).optional(),
      status: z.enum(TASK_STATUSES).optional(),
      priority: z.enum(TASK_PRIORITIES).optional(),
      dueDate: z.coerce.date().optional()
    })
    .refine((d) => Object.keys(d).length > 0, { message: 'At least one field must be provided' })
});

export const taskIdParamSchema = z.object({
  params: projectIdParam.extend({ id: z.coerce.number().int().positive() })
});

export const listTasksQuerySchema = z.object({
  params: projectIdParam,
  query: paginationQuerySchema.extend({
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional()
  })
});