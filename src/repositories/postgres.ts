import postgres from 'postgres'

export type Sql = ReturnType<typeof postgres>

export function createSql(connectionString: string): Sql {
  return postgres(connectionString)
}
