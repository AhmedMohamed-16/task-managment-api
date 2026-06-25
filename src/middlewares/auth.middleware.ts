import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '@utils/jwt.util';
import { AppError } from '@utils/app-error.util';
import { User } from '@models/user.model';

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;

    if (!header?.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    const token = header.slice(7);
    const payload = verifyAccessToken(token);

    // نتأكد إن اليوزر لسه موجود فعليًا، مش بس إن التوكين شكله صالح
    const user = await User.findByPk(payload.sub);
    if (!user) {
      throw new AppError('User no longer exists', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}