import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '.cache/**', 'playwright-report/**', 'test-results/**'] },
  js.configs.recommended, ...tseslint.configs.recommended,
  { files: ['**/*.js', '**/*.mjs', '**/*.ts', '**/*.tsx'], languageOptions: { globals: { URL: 'readonly', fetch: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', console: 'readonly', process: 'readonly', document: 'readonly', localStorage: 'readonly', confirm: 'readonly', crypto: 'readonly' } }, rules: {'@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_'}]} }
);
