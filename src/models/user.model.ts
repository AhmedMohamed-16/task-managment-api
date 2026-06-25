import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes
} from 'sequelize';
import bcrypt from 'bcrypt';
import { sequelize } from './db';

export class User extends Model <
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare email: string;
  declare password: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  // بنخليها instance method عشان الـ controller ميتعاملش مع الـ hash مباشرة
  async comparePassword(plain: string): Promise<boolean> {
    return bcrypt.compare(plain, this.password);
  }

  // طبقة حماية إضافية فوق defaultScope تحت — حتى لو حد نسي يستخدم scope صح
  toSafeJSON() {
    const { password, ...safe } = this.toJSON();
    return safe;
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true }
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
      set(value: string) {
        // تطبيع الإيميل (trim + lowercase) عشان 'A@a.com' و'a@a.com' ميتسجلوش كحسابين
        this.setDataValue('email', String(value).trim().toLowerCase());
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE
  },
  {
    sequelize,
    tableName: 'users',
    // أي query عادي (findAll/findOne) هيرجع كل الحقول إلا الباسورد تلقائيًا
    // لو محتاج الباسورد فعليًا (زي وقت login) استخدم User.unscoped()
    defaultScope: {
      attributes: { exclude: ['password'] }
    },
    hooks: {
      // الهاش بيحصل هنا تلقائيًا قبل أي insert/update — مش مسئولية الـ controller
      // وده بيمنع نسيان الهاش لو فيه أكتر من مكان بيعمل create/update للـ user
      beforeSave: async (user: User) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 12);
        }
      }
    }
  }
);