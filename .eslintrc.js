module.exports = {
  extends: [require.resolve('@umijs/fabric/dist/eslint'), 'plugin:react-hooks/recommended'],
  globals: {
    ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION: true,
    page: true,
    REACT_APP_ENV: true,
    REACT_APP_API_ENV: true,
    tinymce: true,
  },
  rules: {
    'no-param-reassign': 0,
    'no-plusplus': 0,
    '@typescript-eslint/no-unused-vars': 0,
    '@typescript-eslint/no-throw-literal': 0,
  },
};
