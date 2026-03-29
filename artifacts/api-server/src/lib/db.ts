import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env["DATABASE_URL"],
  ssl: process.env["NODE_ENV"] === "production" ? { rejectUnauthorized: false } : false,
});

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS tenbin_users (
        id          SERIAL PRIMARY KEY,
        name        TEXT NOT NULL,
        email       TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_login  TIMESTAMPTZ
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tenbin_sessions (
        sid    VARCHAR NOT NULL COLLATE "default" PRIMARY KEY,
        sess   JSONB NOT NULL,
        expire TIMESTAMPTZ NOT NULL
      );
      CREATE INDEX IF NOT EXISTS tenbin_sessions_expire_idx ON tenbin_sessions (expire);
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tenbin_orders (
        id          SERIAL PRIMARY KEY,
        order_id    TEXT NOT NULL UNIQUE,
        user_id     INTEGER REFERENCES tenbin_users(id) ON DELETE SET NULL,
        items       JSONB NOT NULL,
        shipping    JSONB NOT NULL,
        subtotal    NUMERIC(10,2) NOT NULL,
        shipping_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
        total       NUMERIC(10,2) NOT NULL,
        status      TEXT NOT NULL DEFAULT 'processing',
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  } finally {
    client.release();
  }
}
