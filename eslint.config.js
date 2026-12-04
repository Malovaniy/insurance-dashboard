// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

/** Timers are banned in favour of RxJS (`timer`, `delay`, `debounceTime`). */
const timerBan = ['setTimeout', 'setInterval'].map((name) => ({
  name,
  message: `Use RxJS (timer/delay/debounceTime) instead of ${name}.`,
}));

const sharedTsRules = {
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
  '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  'no-restricted-globals': ['error', ...timerBan],
  'no-restricted-properties': [
    'error',
    ...timerBan.flatMap(({ name, message }) => [
      { object: 'window', property: name, message },
      { object: 'globalThis', property: name, message },
    ]),
  ],
  eqeqeq: ['error', 'always'],
  'no-console': ['error', { allow: ['warn', 'error'] }],
};

module.exports = defineConfig([
  { ignores: ['dist/**', '.angular/**', 'coverage/**', 'playwright-report/**', 'test-results/**'] },
  {
    files: ['src/**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      ...sharedTsRules,
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-output-readonly': 'error',
      '@angular-eslint/no-host-metadata-property': 'off',
      '@angular-eslint/use-lifecycle-interface': 'error',
    },
  },
  {
    files: ['src/**/*.spec.ts'],
    rules: {
      // Tests may legitimately assert on non-null values.
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: ['mock-api/**/*.ts', 'api/**/*.ts', 'e2e/**/*.ts', '*.config.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended],
    rules: { ...sharedTsRules, 'no-console': 'off' },
  },
  {
    files: ['src/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/use-track-by-function': 'off',
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/no-any': 'error',
    },
  },
]);
