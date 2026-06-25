import catchAsync from '@utils/catchAsync.util';
import { AppError } from '@utils/app-error.util';
import { Task } from '@models/task.model';
import { cache, invalidateByPrefix } from '@utils/cache.util';
import { buildPagination, buildSort, buildMeta } from '@utils/apiFeatures.util';
import { getOwnedProjectOrFail } from '@utils/authorize-project-access.util';
import { z } from 'zod';
import { listTasksQuerySchema } from '@validators/task.validator';

type ListTasksQuery =
  z.infer<typeof listTasksQuerySchema>['query'];
const ALLOWED_SORT_FIELDS = ['dueDate', 'priority', 'status', 'createdAt'];

export const createTask = catchAsync(async (req, res) => {
  const projectId = Number(req.params.projectId);
  await getOwnedProjectOrFail(projectId, req.user!); // يتحقق إن المستخدم يملك المشروع الأب

  const { title, description, status, priority, dueDate } = req.body;
  const task = await Task.create({ projectId, title, description, status, priority, dueDate });

  invalidateByPrefix(`tasks:list:project:${projectId}`);
  res.status(201).json({ data: task });
});

export const getTasks = catchAsync(async (req, res) => {
  const projectId = Number(req.params.projectId);
  await getOwnedProjectOrFail(projectId, req.user!);

  const query = req.validated!.query as ListTasksQuery;
  const { page, limit, offset } = buildPagination(query);
  const order = buildSort(query, { allowedSortFields: ALLOWED_SORT_FIELDS });

  const cacheKey = `tasks:list:project:${projectId}:${JSON.stringify(query)}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.status(200).json(cached);

  const where: Record<string, unknown> = { projectId };
  if (query.status) where.status = query.status;
  if (query.priority) where.priority = query.priority;

  const { rows, count } = await Task.findAndCountAll({ where, order, limit, offset });

  const payload = { data: rows, meta: buildMeta(count, page, limit) };
  cache.set(cacheKey, payload);
  res.status(200).json(payload);
});

export const getTask = catchAsync(async (req, res) => {
  const projectId = Number(req.params.projectId);
  await getOwnedProjectOrFail(projectId, req.user!);

  const task = await Task.findOne({ where: { id: Number(req.params.id), projectId } });
  if (!task) throw new AppError('Task not found', 404);

  res.status(200).json({ data: task });
});

export const updateTask = catchAsync(async (req, res) => {
  const projectId = Number(req.params.projectId);
  await getOwnedProjectOrFail(projectId, req.user!);

  const task = await Task.findOne({ where: { id: Number(req.params.id), projectId } });
  if (!task) throw new AppError('Task not found', 404);

  await task.update(req.body);

  invalidateByPrefix(`tasks:list:project:${projectId}`);
  res.status(200).json({ data: task });
});

export const deleteTask = catchAsync(async (req, res) => {
  const projectId = Number(req.params.projectId);
  await getOwnedProjectOrFail(projectId, req.user!);

  const task = await Task.findOne({ where: { id: Number(req.params.id), projectId } });
  if (!task) throw new AppError('Task not found', 404);

  await task.destroy();

  invalidateByPrefix(`tasks:list:project:${projectId}`);
  res.status(204).send();
});