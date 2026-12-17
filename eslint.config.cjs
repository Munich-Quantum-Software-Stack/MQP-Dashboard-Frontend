const js = require('@eslint/js');
const globals = require('globals');
const prettierPlugin = require('eslint-plugin-prettier');
const reactHooks = require('eslint-plugin-react-hooks');
const security = require('eslint-plugin-security');
const prettierConfig = require('./config/linting/.prettierrc.json');

module.exports = [
  {
    ignores: ['build/**', 'coverage/**', 'node_modules/**'],
  },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        process: 'readonly',
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      security,
      prettier: prettierPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...security.configs.recommended.rules,
      'no-unused-vars': 'off',
      'no-useless-assignment': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-console': 'off',
      'no-debugger': 'warn',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*'],
              message:
                'Use path aliases (@components, @utils, @assets, @hooks, @store, @data) instead of relative imports.',
            },
            {
              group: ['src/*'],
              message:
                'Use path aliases (@components, @utils, @assets, @hooks, @store, @data) instead of src/ prefix.',
            },
          ],
        },
      ],
      'prettier/prettier': ['error', prettierConfig],
    },
  },
];
