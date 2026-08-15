import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const schemaPath = fileURLToPath(new URL('./schema.graphql', import.meta.url))

export const typeDefs = readFileSync(schemaPath, 'utf8')
