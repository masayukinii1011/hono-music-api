import { GraphQLError, type ValidationRule } from 'graphql'

const DEFAULT_MAX_DEPTH = 10

export function createDepthLimitRule(maxDepth = DEFAULT_MAX_DEPTH): ValidationRule {
  return (context) => ({
    Field(_node, _key, _parent, path) {
      const depth = path.filter((segment) => typeof segment === 'string').length
      if (depth > maxDepth) {
        context.reportError(
          new GraphQLError(`Query exceeds maximum depth of ${maxDepth}`),
        )
      }
    },
  })
}
