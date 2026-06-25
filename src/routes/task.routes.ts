import { Router } from 'express';
import { validate } from '@middlewares/validate.middleware';
import {
  createTaskSchema, updateTaskSchema, taskIdParamSchema, listTasksQuerySchema
} from '@validators/task.validator';
import { createTask, getTasks, getTask, updateTask, deleteTask } from '@controllers/task.controller';

// mergeParams: true ضروري عشان نقدر نقرا :projectId من الراوتر الأب
const router = Router({ mergeParams: true });

router.route('/')
  .post(validate(createTaskSchema), createTask)
  .get(validate(listTasksQuerySchema), getTasks);

router.route('/:id')
  .get(validate(taskIdParamSchema), getTask)
  .patch(validate(updateTaskSchema), updateTask)
  .delete(validate(taskIdParamSchema), deleteTask);

export default router;