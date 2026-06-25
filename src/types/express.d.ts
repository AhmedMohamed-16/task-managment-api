import { User } from '@model';

// عشان نقدر نحط req.user من غير ما TypeScript يصرخ
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export {};