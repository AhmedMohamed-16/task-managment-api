import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';
import { AppError } from '@utils/app-error.util';

interface ValidatedRequestParts {
  body?: unknown;
  query?: unknown;
  params?: unknown;
}

declare module 'express-serve-static-core' {
  interface Request {
    validated?: ValidatedRequestParts;
  }
}

export const validate =
  <T extends ZodType>(schema: T) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      });

      req.validated = parsed as ValidatedRequestParts;

      // req.body نوعه `any` أصلاً في تايبس إكسبريس، فمفيش تعارض لو أعدنا تعيينه
      const { body } = parsed as ValidatedRequestParts;
      if (body) req.body = body;

      // ⚠️ ما بنعيدش تعيين req.params / req.query:
      // في Express 5، req.query قراية فقط (getter)، وreq.params دايمًا strings في الـ types الأصلية.
      // لو الـ schema عمل coerce (زي تحويل id من string لـ number)،
      // اقرأ النسخة المحوّلة من req.validated.params / req.validated.query جوه الـ controller،
      // مش من req.params/req.query مباشرة.

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const message = err.issues
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; ');
        return next(new AppError(message, 400));
      }
      next(err);
    }
  };