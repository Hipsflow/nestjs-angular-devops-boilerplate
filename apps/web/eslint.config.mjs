import eslint from '@eslint/js';
import angular from '@angular-eslint/eslint-plugin';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**'] },
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
    plugins: { '@angular-eslint': angular },
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'error',
      '@angular-eslint/prefer-standalone': 'error',
    },
  },
);
