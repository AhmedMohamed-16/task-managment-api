const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const js = require('@eslint/js');

module.exports = [
  // دمج الإعدادات الموصى بها للجافاسكريبت
  js.configs.recommended,
  {
    // تحديد الملفات التي سيتم فحصها (بديل الـ --ext)
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'commonjs', // 🟢 متوافق مع نظامك
      globals: {
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly'
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin
    },
    rules: {
      ...tsPlugin.configs.recommended.rules, // دمج قواعد التايب سكريبت
      'semi': ['error', 'always'],
      'quotes': ['error', 'single'],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn'],
      'comma-dangle': ['error', 'never']
    }
  },
  {
    // الملفات والمجلدات التي يتم تجاهلها (Ignore Patterns)
    ignores: ['dist/**', 'node_modules/**', 'build.js']
  }
];