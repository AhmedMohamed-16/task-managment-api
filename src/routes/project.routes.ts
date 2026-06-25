import { Router } from 'express';
import { requireAuth } from '@middlewares/auth.middleware'; // مفروض موجودة من قسم Auth
import { validate } from '@middlewares/validate.middleware';
import {
  createProjectSchema, updateProjectSchema, projectIdParamSchema, listProjectsQuerySchema
} from '@validators/project.validator';
import { createProject, getProjects, getProject, updateProject, deleteProject } from '@controllers/project.controller';
import taskRouter from './task.routes';

const router = Router();

router.use(requireAuth);

router.route('/')
  .post(validate(createProjectSchema), createProject)
  .get(validate(listProjectsQuerySchema), getProjects);

router.route('/:id')
  .get(validate(projectIdParamSchema), getProject)
  .patch(validate(updateProjectSchema), updateProject)
  .delete(validate(projectIdParamSchema), deleteProject);

router.use('/:projectId/tasks', taskRouter);

export default router;