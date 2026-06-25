import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login } from '../controllers/auth.controller';

const router = Router();

// بما إن express-rate-limit موجود عندك بالفعل، حدّيته هنا بس على /login
// عشان نقلل brute-force على الباسورد (مش جزء من السبيك بس إضافة رخيصة ومفيدة)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { message: 'Too many login attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false
});

router.post('/register', register);
router.post('/login', loginLimiter, login);

export { router as authRouter };