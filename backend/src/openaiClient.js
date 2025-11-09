import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function askOpenAI({
  prompt,
  model = process.env.OPENAI_MODEL || "gpt-4o-mini",
  temperature = 1,
}) {
  const resp = await client.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    temperature,
  });
  const choice = resp.choices?.[0];
  const text = choice?.message?.content ?? "";
  return { text, raw: resp, tokens: resp.usage?.total_tokens ?? 0 };
}
