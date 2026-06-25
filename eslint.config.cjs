const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  js.configs.recommended,

  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      semi: ['error', 'always'],
      quotes: ['error', 'single'],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn'],
      'comma-dangle': ['error', 'never'],
      // 🟢 جديد: امنع تعارض no-redeclare مع Fetch API globals (Request/Response/Headers/fetch)
      // اللي مكتبة globals.node بقت تضيفها بسبب Node 18+. الـ TS compiler نفسه كافي لمسك
      // أي تعارض أسماء حقيقي، فمفيش حاجة هتفوتنا بإيقاف الفحص ده.
      'no-redeclare': ['error', { builtinGlobals: false }],
    },
  },

  {
    files: ['src/**/*.js', '.sequelizerc'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'comma-dangle': ['error', 'never'],
    },
  },

  {
    ignores: ['dist/**', 'node_modules/**', 'build.js'],
  },
];