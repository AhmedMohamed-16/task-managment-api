import catchAsync from '@utils/catchAsync.util';
import { AppError } from '@utils/app-error.util';
import { Project } from '@models/project.model';
import { cache, invalidateByPrefix } from '@utils/cache.util';
import { buildPagination, buildSort, buildMeta } from '@utils/apiFeatures.util';
import { getOwnedProjectOrFail } from '@utils/authorize-project-access.util';
import { z } from 'zod';
import { listProjectsQuerySchema } from '@validators/project.validator';

type ListProjectsQuery =
  z.infer<typeof listProjectsQuerySchema>['query'];
const ALLOWED_SORT_FIELDS = ['title', 'status', 'createdAt', 'updatedAt'];

export const createProject = catchAsync(async (req, res) => {
  const { title, description, status } = req.body;
  const project = await Project.create({ title, description, status, ownerId: req.user!.id });

  invalidateByPrefix('projects:list:user:');
  res.status(201).json({ data: project });
});

export const getProjects = catchAsync(async (req, res) => {
  const query = req.validated!.query as ListProjectsQuery;
  const { page, limit, offset } = buildPagination(query);
  const order = buildSort(query, { allowedSortFields: ALLOWED_SORT_FIELDS });

  const cacheKey = `projects:list:user:${req.user!.id}:${JSON.stringify(query)}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.status(200).json(cached);

  const where: Record<string, unknown> = req.user!.role === 'admin' ? {} : { ownerId: req.user!.id };
  if (query.status) where.status = query.status;

  const { rows, count } = await Project.findAndCountAll({ where, order, limit, offset });

  const payload = { data: rows, meta: buildMeta(count, page, limit) };
  cache.set(cacheKey, payload);
  res.status(200).json(payload);
});

export const getProject = catchAsync(async (req, res) => {
  const projectId = Number(req.params.id);
  const project = await getOwnedProjectOrFail(projectId, req.user!);
  res.status(200).json({ data: project });
});

export const updateProject = catchAsync(async (req, res) => {
  const projectId = Number(req.params.id);
  const project = await getOwnedProjectOrFail(projectId, req.user!);

  await project.update(req.body);

  invalidateByPrefix(`projects:single:${projectId}`);
  invalidateByPrefix('projects:list:user:');
  res.status(200).json({ data: project });
});

export const deleteProject = catchAsync(async (req, res) => {
  const projectId = Number(req.params.id);
  const project = await getOwnedProjectOrFail(projectId, req.user!);

  await project.destroy(); // الـ tasks بتتمسح تلقائيًا (onDelete: CASCADE في الـ association)

  invalidateByPrefix(`projects:single:${projectId}`);
  invalidateByPrefix('projects:list:user:');
  invalidateByPrefix(`tasks:list:project:${projectId}`);
  res.status(204).send();
});