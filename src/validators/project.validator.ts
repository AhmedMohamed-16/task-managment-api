import { z } from 'zod';
import { PROJECT_STATUSES } from '@models/project.model';
import { paginationQuerySchema } from './common.validator';

export const createProjectSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(PROJECT_STATUSES).optional()
  })
});

export const updateProjectSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z
    .object({
      title: z.string().trim().min(3).max(150).optional(),
      description: z.string().trim().max(2000).optional(),
      status: z.enum(PROJECT_STATUSES).optional()
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided'
    })
});

export const projectIdParamSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() })
});

export const listProjectsQuerySchema = z.object({
  query: paginationQuerySchema.extend({
    status: z.enum(PROJECT_STATUSES).optional()
  })
});