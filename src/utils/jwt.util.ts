import jwt, { type SignOptions } from 'jsonwebtoken';
import { AppError } from './app-error.util';

const { JWT_SECRET, JWT_EXPIRES_IN } = process.env;

if (!JWT_SECRET) {
  throw new Error('Missing required env var: JWT_SECRET');
}

// تعديل الـ interface لجعل الـ role اختيارية إذا لم تكن بحاجة لها دائماً،
// أو تأكد من تمريرها عند عمل sign.
export interface JwtPayload {
  sub: number;
  role?: string;
}

export function signAccessToken(userId: number): string {
  const options: SignOptions = {
    expiresIn: (JWT_EXPIRES_IN as SignOptions['expiresIn']) || '1h'
  };
  
   return jwt.sign({ sub: userId }, JWT_SECRET as string, options);
}

export function verifyAccessToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET as string);
    return decoded as unknown as JwtPayload;
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
}