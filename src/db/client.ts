import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema.js'

export type Db = PostgresJsDatabase<typeof schema>
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
export type DbExecutor = Db | Tx

export type DbConnection = {
  db: Db
  close: () => Promise<void>
}

export function createDb(connectionString: string): DbConnection {
  const client = postgres(connectionString, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  })

  return {
    db: drizzle({ client, schema }),
    close: () => client.end({ timeout: 5 }),
  }
}
