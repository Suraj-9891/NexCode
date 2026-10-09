import dotenv from "dotenv";
dotenv.config({ override: true });
import { ChatOpenRouter } from "@langchain/openrouter";

export function getLLM() {
  dotenv.config({ override: true });
  const apiKey = process.env.OPENROUTER_API_KEY;
  const modelName = process.env.OPENROUTER_MODEL || "openrouter/free";
  const maxTokens = process.env.OPENROUTER_MAX_TOKENS
    ? parseInt(process.env.OPENROUTER_MAX_TOKENS, 10)
    : 2048;

  const config = {
    apiKey: apiKey,
    model: modelName,
    temperature: 0,
    maxTokens: maxTokens,
  };

  if (!process.env.OPENROUTER_MODEL || process.env.OPENROUTER_MODEL === "openrouter/free") {
    config.models = [
      "openrouter/free",
      "meta-llama/llama-3.3-70b-instruct:free",
    ];
    config.route = "fallback";
  }

  return new ChatOpenRouter(config);
}

const llm = new Proxy({}, {
  get(target, prop) {
    const instance = getLLM();
    const val = instance[prop];
    if (typeof val === "function") {
      return val.bind(instance);
    }
    return val;
  }
});

export default llm;