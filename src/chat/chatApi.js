import { apiUrl } from "../api.js";

const API = "/api/chat";

// Shared by the app shell (session list) and the chat page (messages), so both
// surfaces agree on how chat failures are shown.
export async function chatRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(apiUrl(`${API}${path}`), {
      method: options.method || "GET",
      credentials: "include",
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.timeout(60000),
    });
  } catch {
    throw new Error("无法连接问答服务，请检查网络后重试。");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Show a short fallback if a proxy returns a non-JSON error.
  }
  if (!response.ok) {
    throw new Error(typeof payload?.detail === "string" ? payload.detail : "暂时无法完成请求，请稍后重试。");
  }
  return payload;
}

export function formatSessionTitle(session, t) {
  return session.title || t("新对话");
}

// Streams one chat turn: server-sent events carry text deltas, then a final
// "done" event with the saved transcript. Abort through the supplied signal.
export async function chatStream(path, { body, signal, onDelta } = {}) {
  let response;
  try {
    response = await fetch(apiUrl(`${API}${path}`), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new Error("无法连接问答服务，请检查网络后重试。");
  }

  if (!response.ok) {
    let payload = null;
    try { payload = await response.json(); } catch { /* fall through to the generic message */ }
    throw new Error(typeof payload?.detail === "string" ? payload.detail : "暂时无法完成请求，请稍后重试。");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalMessages = null;
  let streamError = null;

  const handleLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) return;
    let event;
    try { event = JSON.parse(trimmed.slice(5).trim()); } catch { return; }
    if (event.type === "delta" && typeof event.text === "string") {
      onDelta?.(event.text);
    } else if (event.type === "done" && Array.isArray(event.messages)) {
      finalMessages = event.messages;
    } else if (event.type === "error") {
      streamError = new Error(event.detail || "AI 暂时无法回答，请稍后重试。");
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newlineIndex;
      while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
        handleLine(buffer.slice(0, newlineIndex));
        buffer = buffer.slice(newlineIndex + 1);
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) handleLine(buffer);
  } finally {
    reader.releaseLock();
  }

  if (streamError) throw streamError;
  if (!finalMessages) throw new Error("回答没有完整返回，请重试。");
  return finalMessages;
}
