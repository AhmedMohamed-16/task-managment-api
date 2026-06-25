import { Request, Response, NextFunction } from 'express';
import { User } from '@models/user.model';
import { signAccessToken } from '@utils/jwt.util';
import { AppError } from '@utils/app-error.util';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
      throw new AppError('name, email and password are required', 400);
    }
    if (typeof password !== 'string' || password.length < 8) {
      throw new AppError('password must be at least 8 characters', 400);
    }

    const existing = await User.findOne({
      where: { email: String(email).trim().toLowerCase() }
    });
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const user = await User.create({ name, email, password });
    const token = signAccessToken(user.id);

    res.status(201).json({ user: user.toSafeJSON(), token });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      throw new AppError('email and password are required', 400);
    }

    // .unscoped() لازم هنا عشان defaultScope بيشيل password من الـ query أصلاً
    const user = await User.unscoped().findOne({
      where: { email: String(email).trim().toLowerCase() }
    });

    // نفس الرسالة في حالة 'مفيش يوزر' و'باسورد غلط'
    // عشان منسربش هل الإيميل ده مسجل في النظام أصلاً ولا لأ
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signAccessToken(user.id);
    res.status(200).json({ user: user.toSafeJSON(), token });
  } catch (err) {
    next(err);
  }
}