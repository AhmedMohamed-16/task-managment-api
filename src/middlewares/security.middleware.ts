import helmet from "helmet";
import rateLimit from "express-rate-limit";

// rate limiter عام لكل الـ API
// ⚠️ لو السيرفر شغال على أكتر من instance (PM2 cluster / containers)،
// الـ MemoryStore الافتراضي بيعد لكل process لوحده. لو ده مهم عندك،
// استخدم store خارجي مشترك (مثلاً rate-limit-redis).
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 100, // حد أقصى 100 طلب لكل IP لكل نافذة
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests from this IP, please try again later." },
});

// limiter أصرم، جاهز تستخدمه لاحقًا على routes حساسة (login/register)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts, please try again later." },
});

const securityMiddleware = [helmet(), limiter];

export default securityMiddleware;