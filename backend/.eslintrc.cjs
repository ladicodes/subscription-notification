module.exports = {
  env: {
    commonjs: true,
    es2022: true,
    node: true,
    jest: true
  },
  extends: ["eslint:recommended"],
  parserOptions: {
    ecmaVersion: "latest"
  },
  rules: {
    "no-console": ["error", { allow: ["warn", "error", "info"] }]
  }
};
