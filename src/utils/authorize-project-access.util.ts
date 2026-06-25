import { Project } from '@models/project.model';
import { AppError } from '@utils/app-error.util';

interface AuthUser {
  id: number;
  role: 'admin' | 'member';
}

export async function getOwnedProjectOrFail(projectId: number, user: AuthUser) {
  const project = await Project.findByPk(projectId);

  if (!project) throw new AppError('Project not found', 404);

  if (user.role !== 'admin' && project.ownerId !== user.id) {
    throw new AppError('You do not have access to this project', 403);
  }

  return project;
}