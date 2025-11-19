import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from "ai";
import { openai } from "@ai-sdk/openai";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, model }: { messages: UIMessage[]; model: string } =
    await req.json();

  const prompt = convertToModelMessages(messages);

  const result = streamText({
    model: openai(model || "gpt-4o"),
    prompt,
    abortSignal: req.signal,
  });
  const reasoningChunks = [];

  for await (const part of result.fullStream) {
    console.log(part.type);
    if (part.type.startsWith("reasoning")) {
      reasoningChunks.push(part);
    } else if (part.type === "text-delta") {
      const chunk = part;
    }
  }
  const reasoning = await result.reasoning;
  const reasoningDetails = await result.reasoningText;

  console.log({ reasoning, reasoningDetails, reasoningChunks });

  return result.toUIMessageStreamResponse({
    onFinish: async ({ isAborted }) => {
      if (isAborted) {
        console.log("[v0] Chat request aborted");
      }
    },
    consumeSseStream: consumeStream,
  });
}
