"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from "ai";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Send } from "lucide-react";

type ChatMessage = UIMessage;

const AVAILABLE_MODELS = [
  // { value: "gpt-5-mini", label: "GPT-5 Mini" },
  { value: "gpt-5", label: "GPT-5" },
  { value: "o3-mini", label: "O3 Mini (Reasoning)" },
  { value: "o1", label: "O1 (Reasoning)" },
  // { value: "anthropic/claude-sonnet-4.5", label: "Claude Sonnet 4.5" },
  // { value: "xai/grok-4-fast", label: "Grok 4 Fast" },
];

export default function ChatPage() {
  const [selectedModel, setSelectedModel] = useState("gpt-5");
  const [input, setInput] = useState("");

  const { messages, sendMessage, status } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { model: selectedModel },
    }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === "in_progress") return;

    sendMessage({ text: input });
    setInput("");
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="flex items-center justify-between px-4 py-3 mx-auto max-w-4xl">
          <h1 className="text-xl font-semibold text-foreground">AI Chat</h1>
          <Select value={selectedModel} onValueChange={setSelectedModel}>
            <SelectTrigger className="w-60">
              <SelectValue placeholder="Select model" />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_MODELS.map((model) => (
                <SelectItem key={model.value} value={model.value}>
                  {model.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 px-4 py-6 overflow-y-auto">
        <div className="mx-auto space-y-4 max-w-4xl">
          {messages.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                Start a conversation with the AI. Select a model and type your
                message below.
              </p>
            </Card>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <Card
                className={`max-w-[80%] p-4 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                {message.parts.map((part, index) => {
                  if (part.type === "text") {
                    return (
                      <div
                        key={index}
                        className="whitespace-pre-wrap text-sm leading-relaxed"
                      >
                        {part.text}
                      </div>
                    );
                  }

                  // Display reasoning for reasoning models
                  if (part.type === "reasoning") {
                    return (
                      <details
                        key={index}
                        className="mb-2 p-3 rounded bg-accent/50"
                      >
                        <summary className="font-medium cursor-pointer text-accent-foreground">
                          Reasoning
                        </summary>
                        <div className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">
                          {part.reasoning}
                        </div>
                      </details>
                    );
                  }

                  return null;
                })}

                {message.role === "assistant" &&
                  message.parts.length === 0 &&
                  status === "in_progress" && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Thinking...</span>
                    </div>
                  )}
              </Card>
            </div>
          ))}
        </div>
      </main>

      {/* Input */}
      <footer className="border-t bg-card">
        <form
          onSubmit={handleSubmit}
          className="flex gap-2 items-center px-4 py-3 mx-auto max-w-4xl"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 min-h-[60px] max-h-[200px] resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            disabled={status === "in_progress"}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || status === "in_progress"}
            className="h-[60px] w-[60px]"
          >
            {status === "in_progress" ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </form>
      </footer>
    </div>
  );
}
