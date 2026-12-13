
import { useState, useEffect, useRef } from "react";
import {
  getChatHistory,
  sendMessage,
  clearChatHistory,
} from "../services/chatService";

function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const userId = localStorage.getItem("userId") || "1";

  useEffect(() => {
    loadConversation();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const loadConversation = async () => {
    try {
      const response = await getChatHistory(userId);

      if (response.success) {
        setMessages(response.history || []);
      }
    } catch (error) {
      console.error("Failed to load chat history:", error);
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();

    const textToSend = input.trim();

    if (!textToSend || loading) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      message: textToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendMessage(userId, textToSend);

      if (response.success) {
        const aiMessage = {
          id: Date.now() + 1,
          sender: "assistant",
          message: response.response,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, aiMessage]);
      } else {
        throw new Error(response.message || "AI response failed");
      }
    } catch (error) {
      console.error("AI Chat Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          sender: "assistant",
          message:
            "Sorry, I could not process your message. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear this conversation?"
    );

    if (!confirmed) return;

    try {
      const response = await clearChatHistory(userId);

      if (response.success) {
        setMessages([]);
      }
    } catch (error) {
      console.error("Clear chat error:", error);
      alert("Unable to clear conversation.");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "calc(100vh - 150px)",
        minHeight: "450px",
        backgroundColor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        overflow: "hidden",
      }}
    >
      {/* Chat Header */}
      <div
        style={{
          padding: "18px 24px",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h3 style={{ margin: 0, color: "#1e293b" }}>
            AI Placement Mentor
          </h3>
          <p style={{ margin: "5px 0 0", fontSize: "12px", color: "#64748b" }}>
            Ask anything about your career and placement preparation.
          </p>
        </div>

        <button
          onClick={handleClear}
          style={{
            padding: "9px 14px",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            backgroundColor: "#ffffff",
            color: "#dc2626",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Clear Chat
        </button>
      </div>

      {/* Chat Messages */}
      <div
        style={{
          flex: 1,
          padding: "24px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          backgroundColor: "#f8fafc",
        }}
      >
        {messages.length === 0 && (
          <div
            style={{
              margin: "auto",
              textAlign: "center",
              color: "#64748b",
              maxWidth: "400px",
            }}
          >
            <div style={{ fontSize: "45px" }}>💬</div>
            <h3 style={{ color: "#334155" }}>
              Welcome to AI Placement Mentor
            </h3>
            <p>
              Type your question below. Your AI mentor is ready to help
              with programming, technical interviews, resumes, projects,
              and career guidance.
            </p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.sender === "user";

          return (
            <div
              key={msg.id || msg.timestamp || index}
              style={{
                display: "flex",
                justifyContent: isUser ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  maxWidth: "75%",
                  padding: "13px 18px",
                  borderRadius: isUser
                    ? "16px 16px 2px 16px"
                    : "16px 16px 16px 2px",
                  backgroundColor: isUser ? "#2563eb" : "#ffffff",
                  color: isUser ? "#ffffff" : "#1e293b",
                  border: isUser ? "none" : "1px solid #e2e8f0",
                  fontSize: "14px",
                  lineHeight: "1.7",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {msg.message}
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              alignSelf: "flex-start",
              padding: "12px 18px",
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              color: "#64748b",
              fontSize: "13px",
            }}
          >
            AI Mentor is thinking...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form
        onSubmit={handleSend}
        style={{
          display: "flex",
          gap: "12px",
          padding: "16px 24px",
          borderTop: "1px solid #e2e8f0",
          backgroundColor: "#ffffff",
          alignItems: "center",
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
          placeholder="Type your message here..."
          rows={1}
          disabled={loading}
          style={{
            flex: 1,
            padding: "13px 16px",
            border: "1px solid #cbd5e1",
            borderRadius: "9px",
            fontSize: "14px",
            color: "#1e293b",
            caretColor: "#2563eb",
            WebkitTextFillColor: "#1e293b",
            backgroundColor: loading ? "#f1f5f9" : "#ffffff",
            outline: "none",
            resize: "none",
            fontFamily: "inherit",
            lineHeight: "1.5",
          }}
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            padding: "13px 22px",
            border: "none",
            borderRadius: "9px",
            backgroundColor:
              loading || !input.trim() ? "#94a3b8" : "#2563eb",
            color: "#ffffff",
            fontWeight: "600",
            cursor:
              loading || !input.trim() ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}

export default ChatPage;
