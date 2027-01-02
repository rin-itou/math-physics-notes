import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['js/**/*.js', 'chapters/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, katex: 'readonly' },
    },
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
      // 筆記內容寫在樣板字串裡，標題用全形空白。
      'no-irregular-whitespace': ['error', { skipTemplates: true, skipRegExps: true }],
      // symbols.js 與 app.js 用控制字元當作暫時的標記。
      'no-control-regex': 'off',
    },
  },
  {
    files: ['tools/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } },
  },
];
