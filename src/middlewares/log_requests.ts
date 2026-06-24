import morgan, { StreamOptions } from 'morgan';
import logger from '@utils/logger.util'; // تأكد من صحة مسار ملف الـ logger الخاص بك

// توجيه مخرجات morgan لتكتب داخل الـ Winston logger بدلاً من الـ Console الافتراضي
const stream: StreamOptions = {
  write: (message) => logger.http(message.trim()) // نستخدم مستوى http المخصص للطلبات
};

// تحديد البيئة: في الـ dev نريد تفاصيل ملونة وقصيرة، في الـ prod نريد التفاصيل كاملة
const skip = () => false;
// اختيار صيغة السجل بناءً على البيئة (dev تنبض بالألوان، combined صيغة السيرفرات الرسمية)
const morganFormat = process.env.NODE_ENV === 'development' ? 'dev' : 'combined';

const requestLogger = morgan(morganFormat, { stream, skip });

export default requestLogger;