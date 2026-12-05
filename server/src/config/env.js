require("dotenv").config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "dev-only-change-jwt-secret",
  fieldEncryptionKey: process.env.FIELD_ENCRYPTION_KEY || "dev-only-change-encryption-key",
  databaseUrl: process.env.DATABASE_URL || "",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "gbv_referral",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
  },
  staffBootstrap: {
    adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    adminPassword: process.env.ADMIN_PASSWORD || "",
    adminName: (process.env.ADMIN_NAME || "Platform Admin").trim(),
    coordinatorEmail: (process.env.COORDINATOR_EMAIL || "").trim().toLowerCase(),
    coordinatorPassword: process.env.COORDINATOR_PASSWORD || "",
    coordinatorName: (process.env.COORDINATOR_NAME || "Referral Coordinator").trim(),
  },
};
