const { Pool } = require("pg");
const env = require("./env");

const needsSsl =
  Boolean(env.databaseUrl) &&
  !env.databaseUrl.includes("localhost") &&
  !env.databaseUrl.includes("127.0.0.1");

const pool = env.databaseUrl
  ? new Pool({
      connectionString: env.databaseUrl,
      ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    })
  : new Pool(env.db);

module.exports = pool;
