import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type Message { id: ID!, role: String!, text: String!, createdAt: String! }
  type ChatResponse { reply: String!, meta: String }

  type User { id: ID!, email: String!, name: String }
  type AuthPayload { token: String!, user: User! }

  type Metric {
    id: ID!
    metricName: String!
    value: Float!
    unit: String
    timestamp: String!
  }

  input MetricInput {
    metricName: String!
    value: Float!
    unit: String
    timestamp: String
  }

  input ChatInput { message: String!, sessionId: String }

  input SignupInput { email: String!, password: String!, name: String }
  input LoginInput { email: String!, password: String! }

  type MetricsOverview {
    requestsToday: Int!
    tokensToday: Int!
    totalRequests: Int!
    totalTokens: Int!
  }

  type MetricsSeriesPoint { date: String! value: Float! }
  type SessionPoint { date: String! sessions: Int! }

  type Query {
    health: String!
    me: User
    history(sessionId: String): [Message!]

    metricsOverview: MetricsOverview!
    metricsRequestsByDay(days: Int = 30): [MetricsSeriesPoint!]!
    metricsTokensByDay(days: Int = 30): [MetricsSeriesPoint!]!
    sessionsByDay(days: Int = 30): [SessionPoint!]!

    # list metrics for user
    metrics(limit: Int = 100): [Metric!]!

    # AI ask
    askAI(prompt: String!): String!
  }

  type Mutation {
    signup(input: SignupInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    chat(input: ChatInput!): ChatResponse!

    addMetric(input: MetricInput!): Metric!
  }
`;
