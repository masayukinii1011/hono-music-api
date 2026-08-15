import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema.js'

export type Db = PostgresJsDatabase<typeof schema>
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
export type DbExecutor = Db | Tx

export function createDb(connectionString: string): Db {
  const client = postgres(connectionString)
  return drizzle({ client, schema })
}
