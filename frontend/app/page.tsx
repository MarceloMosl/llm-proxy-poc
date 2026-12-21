"use client";

import { FormEvent, KeyboardEvent, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Provider = "OpenAI" | "Anthropic" | "OpenRouter";
type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const providerDetails: Record<Provider, { label: string; model: string; icon: string }> = {
  OpenAI: { label: "OpenAI", model: "GPT-4o mini", icon: "✳" },
  Anthropic: { label: "Anthropic", model: "Claude", icon: "◈" },
  OpenRouter: { label: "Open source", model: "OpenRouter / free models", icon: "⌘" },
};

const suggestions = [
  "Explain a tricky concept simply",
  "Help me write something",
  "Brainstorm ideas with me",
  "Write or debug some code",
];

export default function Home() {
  const [provider, setProvider] = useState<Provider>("OpenAI");
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [isSending, setIsSending] = useState(false);

  console.log("Current messages:", isSending);
  async function sendMessage(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const text = prompt.trim();
    if (!text || isSending) return;

    const userMessage: Message = { id: Date.now(), role: "user", content: text };
    const assistantMessage: Message = {
      id: Date.now() + 1,
      role: "assistant",
      content: "",
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);
    setPrompt("");
    setIsSending(true);

    const updateAssistant = (content: string) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessage.id ? { ...message, content } : message,
        ),
      );
    };

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, provider, options: {} }),
      });

      if (!response.ok || !response.body) {
        const detail = await response.text();
        throw new Error(detail || `Request failed (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          const dataLine = event.split("\n").find((line) => line.startsWith("data:"));
          if (!dataLine) continue;

          const data = JSON.parse(dataLine.slice(5).trim()) as {
            delta?: string;
            error?: string;
            done?: boolean;
          };

          if (data.error) throw new Error(data.error);
          if (data.delta) {
            answer += data.delta;
            updateAssistant(answer);
          }
        }

        if (done) break;
      }
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : "Something went wrong while connecting.";
      updateAssistant(
        provider === "OpenRouter"
          ? "Open-source models need an OpenRouter provider configured on the backend."
          : `Couldn't get a response: ${detail}`,
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function startNewChat() {
    if (!isSending) setMessages([]);
  }

  const selectedProvider = providerDetails[provider];

  return (
    <main className="chat-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Onroute home">
          <span className="brand-mark">o</span>
          <span>onroute</span>
        </a>

        <button className="new-chat-button" onClick={startNewChat} type="button">
          <span aria-hidden="true">＋</span> New chat
          <span className="shortcut">⌘ K</span>
        </button>

        <div className="sidebar-section">
          <p className="sidebar-label">Workspace</p>
          <button className="sidebar-link active" type="button">
            <span aria-hidden="true">◌</span> Chat
          </button>
          <button className="sidebar-link" type="button">
            <span aria-hidden="true">⌘</span> Models
          </button>
        </div>

        <div className="sidebar-section recent-section">
          <p className="sidebar-label">Recent</p>
          {messages.length > 0 ? (
            <button className="recent-chat" onClick={startNewChat} type="button">
              {messages.find((message) => message.role === "user")?.content.slice(0, 30)}
            </button>
          ) : (
            <p className="empty-recent">Your conversations will show up here.</p>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="avatar">M</div>
          <div className="profile-copy">
            <span className="profile-name">My workspace</span>
            <span className="profile-plan">Personal</span>
          </div>
          <button className="more-button" type="button" aria-label="More options">
            ···
          </button>
        </div>
      </aside>

      <section className="chat-area">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark">o</span> onroute
          </div>
          <div className="provider-picker">
            <span className="provider-icon" aria-hidden="true">{selectedProvider.icon}</span>
            <select
              aria-label="Choose AI provider"
              onChange={(event) => setProvider(event.target.value as Provider)}
              value={provider}
            >
              <option value="OpenAI">OpenAI</option>
              <option value="Anthropic">Anthropic</option>
              <option value="OpenRouter">Open source · OpenRouter</option>
            </select>
            <span className="model-name">{selectedProvider.model}</span>
            <span className="chevron" aria-hidden="true">⌄</span>
          </div>
          <button className="share-button" type="button" onClick={startNewChat}>
            <span aria-hidden="true">↗</span> New chat
          </button>
        </header>

        <div className="conversation" aria-live="polite">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-sparkle">✳</div>
              <p className="eyebrow">YOUR AI WORKSPACE</p>
              <h1>What can I help<br />you with today?</h1>
              <p className="welcome-description">
                Ask a question, explore an idea, or get something done.
              </p>
              <div className="suggestion-grid">
                {suggestions.map((suggestion, index) => (
                  <button
                    className="suggestion-card"
                    key={suggestion}
                    onClick={() => setPrompt(suggestion)}
                    type="button"
                  >
                    <span className={`suggestion-icon suggestion-icon-${index}`} aria-hidden="true">
                      {["✧", "↗", "◌", "</>"][index]}
                    </span>
                    <span>{suggestion}</span>
                    <span className="suggestion-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <article className={`message message-${message.role}`} key={message.id}>
                  <div className={`message-avatar message-avatar-${message.role}`}>
                    {message.role === "user" ? "M" : selectedProvider.icon}
                  </div>
                  <div className="message-content">
                    <div className="message-heading">
                      <strong>{message.role === "user" ? "You" : selectedProvider.label}</strong>
                      {message.role === "assistant" && (
                        <span className="message-model">{selectedProvider.model}</span>
                      )}
                    </div>
                    {message.role === "assistant" && message.content ? (
                      <div className="markdown-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p>{message.content || (isSending ? "Thinking…" : "")}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={(event) => void sendMessage(event)}>
            <textarea
              aria-label="Message"
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder="Message Onroute..."
              rows={1}
              value={prompt}
            />
            <div className="composer-footer">
              <div className="composer-tools">
                <button aria-label="Attach a file" className="tool-button" type="button">＋</button>
                <span className="composer-hint">Ask anything</span>
              </div>
              <div className="composer-actions">
                <span className="keyboard-hint">↵ to send</span>
                <button
                  aria-label="Send message"
                  className="send-button"
                  disabled={!prompt.trim() || isSending}
                  type="submit"
                >
                  {isSending ? "…" : "↑"}
                </button>
              </div>
            </div>
          </form>
          <p className="disclaimer">
            AI can make mistakes. Check important information.
          </p>
        </div>
      </section>
    </main>
  );
}
