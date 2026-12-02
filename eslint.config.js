import vuePlugin from 'eslint-plugin-vue'

export default [
  ...vuePlugin.configs['flat/recommended'],
  {
    files: ['**/*.{js,ts,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
    },
    rules: {
      'no-unused-vars': 'warn',
    },
  },
  {
    files: ['**/vite.config.ts'],
    rules: {},
  },
]