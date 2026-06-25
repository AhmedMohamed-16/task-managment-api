// import { sequelize } from './db';
// import { User } from './user.model';

// // أي associations بين الموديلز (Project belongsTo User إلخ) تتعرّف هنا
// // بعد كل الـ imports، عشان نضمن إن الموديلز كلها معرّفة الأول

// export { sequelize, User };

import { Project } from './project.model';
import { Task } from './task.model';
import { User } from './user.model'; // فعّلها وعدّل اسم الملف لو الـ User model عندك في مكان تاني

User.hasMany(Project, { foreignKey: 'ownerId', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

export {  User };
export { sequelize } from './db';
export { Project } from './project.model';
export { Task } from './task.model';