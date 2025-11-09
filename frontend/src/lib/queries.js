import { gql } from 'graphql-request';
export const METRICS_OVERVIEW = gql`query MetricsOverview { metricsOverview { requestsToday tokensToday totalRequests totalTokens } }`;
export const METRICS_REQUESTS_BY_DAY = gql`query RequestsByDay($days: Int) { metricsRequestsByDay(days: $days) { date value } }`;
export const METRICS_TOKENS_BY_DAY = gql`query TokensByDay($days: Int) { metricsTokensByDay(days: $days) { date value } }`;
export const SESSIONS_BY_DAY = gql`query SessionsByDay($days: Int) { sessionsByDay(days: $days) { date sessions } }`;
export const METRICS_LIST = gql`query MetricsList($limit:Int){ metrics(limit:$limit){ id metricName value unit timestamp } }`;
export const ASK_AI = gql`query AskAI($prompt:String!){ askAI(prompt:$prompt) }`;
