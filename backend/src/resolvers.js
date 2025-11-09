import { askOpenAI } from "./openaiClient.js";
import { User } from "./models/user.js";
import { Conversation } from "./models/conversation.js";
import { Metric } from "./models/metric.js";
import { hashPassword, comparePassword, signToken } from "./auth.js";
import mongoose from "mongoose";

export const resolvers = {
  Query: {
    health: () => "OK",
    me: async (_, __, { user }) => user || null,
    history: async (_, { sessionId }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const conv = await Conversation.findOne({
        user: user.id,
        sessionId: sessionId || "default",
      }).lean();
      return (conv?.messages || []).map((m) => ({
        id: m._id,
        role: m.role,
        text: m.text,
        createdAt: m.createdAt,
      }));
    },

    metricsOverview: async (_, __, { user }) => {
      if (!user) throw new Error("Unauthenticated");

      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const totalsAgg = await Metric.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(user.id) } },
        {
          $group: {
            _id: null,
            totalRequests: { $sum: 1 },
            totalTokens: { $sum: "$tokens" },
          },
        },
      ]);
      const totals = totalsAgg[0] || { totalRequests: 0, totalTokens: 0 };

      const todayAgg = await Metric.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(user.id),
            createdAt: { $gte: startOfToday },
          },
        },
        {
          $group: {
            _id: null,
            requestsToday: { $sum: 1 },
            tokensToday: { $sum: "$tokens" },
          },
        },
      ]);

      const today = todayAgg[0] || { requestsToday: 0, tokensToday: 0 };

      return {
        requestsToday: today.requestsToday,
        tokensToday: today.tokensToday,
        totalRequests: totals.totalRequests,
        totalTokens: totals.totalTokens,
      };
    },

    metricsRequestsByDay: async (_, { days = 30 }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      // startDate.setHours(0, 0, 0, 0);

      const agg = await Metric.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(user.id),
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      const series = [];
      for (let i = 0; i <= days; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        const key = d.toISOString().slice(0, 10);
        const found = agg.find((a) => a._id === key);
        series.push({ date: key, value: found ? found.count : 0 });
      }
      return series;
    },

    metricsTokensByDay: async (_, { days = 30 }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      //startDate.setHours(0, 0, 0, 0);

      const agg = await Metric.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(user.id),
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
            tokens: { $sum: 0 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      const series = [];
      for (let i = 0; i <= days; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        const key = d.toISOString().slice(0, 10);
        const found = agg.find((a) => a._id === key);
        series.push({ date: key, value: found ? found.tokens : 0 });
      }
      return series;
    },

    sessionsByDay: async (_, { days = 30 }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      //startDate.setHours(0, 0, 0, 0);

      const agg = await Metric.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(user.id),
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              day: {
                $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
              },
              sessionId: "$sessionId",
            },
          },
        },
        { $group: { _id: "$_id.day", sessions: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]);
      const series = [];
      for (let i = 0; i <= days; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        const key = d.toISOString().slice(0, 10);
        const found = agg.find((a) => a._id === key);
        series.push({ date: key, sessions: found ? found.sessions : 0 });
      }
      return series;
    },

    metrics: async (_, { limit = 100 }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const docs = await Metric.find({ userId: user.id })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();
      return docs.map((d) => ({
        id: d._id,
        metricName: d.metricName,
        value: d.value,
        unit: d.unit,
        timestamp: d.timestamp,
      }));
    },

    askAI: async (_, { prompt }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const metrics = await Metric.find({ userId: user.id })
        .sort({ timestamp: -1 })
        .limit(50)
        .lean();
      const summary = metrics
        .slice(0, 20)
        .map(
          (m) =>
            `${m.metricName}: ${m.value} ${m.unit || ""} (${new Date(
              m.timestamp
            )
              .toISOString()
              .slice(0, 10)})`
        )
        .join("\n");
      const fullPrompt = `You are an analytics assistant. Use the following user metrics as context:\n\n${summary}\n\nUser question: ${prompt}\nProvide a concise, actionable insight based on the metrics.`;
      const resp = await askOpenAI({ prompt: fullPrompt });
      return resp.text;
    },
  },

  Mutation: {
    signup: async (_, { input }) => {
      const { email, password, name } = input;
      const exists = await User.findOne({ email });
      if (exists) throw new Error("Email already registered");
      const passwordHash = await hashPassword(password);
      const user = await User.create({ email, name, passwordHash });
      const token = signToken({ userId: user._id });
      return {
        token,
        user: { id: user._id, email: user.email, name: user.name },
      };
    },

    login: async (_, { input }) => {
      const { email, password } = input;
      const user = await User.findOne({ email });
      if (!user) throw new Error("Invalid credentials");
      const ok = await comparePassword(password, user.passwordHash);
      if (!ok) throw new Error("Invalid credentials");
      const token = signToken({ userId: user._id });
      return {
        token,
        user: { id: user._id, email: user.email, name: user.name },
      };
    },

    chat: async (_, { input }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const { message, sessionId = "default" } = input;

      let conv = await Conversation.findOne({ user: user.id, sessionId });
      if (!conv) {
        conv = await Conversation.create({
          user: user.id,
          sessionId,
          messages: [],
        });
      }

      const userMsg = { role: "user", text: message, createdAt: new Date() };
      await conv.appendMessage(userMsg);

      const messagesForLLM = conv.messages
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.text }));

      const modelName = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const llmResponse = await getChatCompletion({
        messages: messagesForLLM,
        modelName,
      });

      const replyText =
        llmResponse?.text ?? String(llmResponse?.raw ?? "No response");

      const assistantMsg = {
        role: "assistant",
        text: replyText,
        createdAt: new Date(),
      };
      await conv.appendMessage(assistantMsg);

      try {
        await Metric.create({
          userId: user.id,
          metricName: "chat_request",
          value: 1,
          unit: "count",
          timestamp: new Date(),
        });
      } catch (err) {
        console.warn("Failed to persist metric", err);
      }

      return { reply: replyText, meta: "ok" };
    },

    addMetric: async (_, { input }, { user }) => {
      if (!user) throw new Error("Unauthenticated");
      const doc = await Metric.create({
        userId: user.id,
        metricName: input.metricName,
        value: input.value,
        unit: input.unit || "",
        timestamp: input.timestamp ? new Date(input.timestamp) : new Date(),
      });
      return {
        id: doc._id,
        metricName: doc.metricName,
        value: doc.value,
        unit: doc.unit,
        timestamp: doc.timestamp,
      };
    },
  },
};
