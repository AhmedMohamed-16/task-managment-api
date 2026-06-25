require("dotenv").config();

const common = {
  dialect: "postgres",
  dialectOptions: process.env.NODE_ENV === "production"
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {}
};

module.exports = {
  development: { ...common, host: process.env.DB_HOST, port: process.env.DB_PORT, database: process.env.DB_NAME, username: process.env.DB_USER, password: process.env.DB_PASSWORD },
  test: { ...common, host: process.env.DB_HOST, port: process.env.DB_PORT, database: process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test`, username: process.env.DB_USER, password: process.env.DB_PASSWORD },
  production: { ...common, use_env_variable: "DATABASE_URL" }
};