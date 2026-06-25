import { sequelize } from './db';
import { User } from './user.model';

// أي associations بين الموديلز (Project belongsTo User إلخ) تتعرّف هنا
// بعد كل الـ imports، عشان نضمن إن الموديلز كلها معرّفة الأول

export { sequelize, User };