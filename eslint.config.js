import vuePlugin from 'eslint-plugin-vue'

export default [
  ...vuePlugin.configs['flat/recommended'],
  {
    files: ['**/*.{js,vue}'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      parser: vuePlugin.vueParser,
    },
    rules: {
      'vue/no-unused-components': 'off',
    },
  },
  {
    files: ['**/vite.config.js'],
    rules: {},
  },
  {
    ignores: ['dist/'],
  },
]