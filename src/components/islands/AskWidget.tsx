import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface Turn {
  id: string;
  role: "user" | "assistant";
  content: string;
}

let turnSeq = 0;
const nextTurnId = () => `t${++turnSeq}`;

interface Source {
  source: string;
  score: number;
}

/** Payload shape of an SSE `data:` line from /api/ask. Every field is optional
 *  because the event type determines which ones are actually present. */
interface SseData {
  sources?: Source[];
  text?: string;
}

const MAX_INPUT = 500;
const MAX_TURNS = 6;

export default function AskWidget({ starters }: { starters: string[] }) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<Turn[]>([]);
  const [streaming, setStreaming] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // history and streaming are the scroll triggers, not values the effect reads.
  // Dropping them stops the log following new messages, which is the whole point.
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps are intentional triggers
  useEffect(() => {
    if (history.length === 0) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [history, streaming]);

  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  async function send(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    if (history.length >= MAX_TURNS * 2) {
      setError("Six turns is the cap. Refresh to start a new conversation.");
      return;
    }
    setError(null);
    setSources([]);
    setBusy(true);
    setInput("");
    const nextHistory: Turn[] = [...history, { id: nextTurnId(), role: "user", content: q }];
    setHistory(nextHistory);
    setStreaming("");

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history: nextHistory }),
        signal: ctrl.signal,
      });

      if (res.status === 429) {
        setError(
          "Daily question limit hit on this network. Try again tomorrow, or email Daniel directly.",
        );
        setHistory(history);
        setBusy(false);
        return;
      }
      if (!res.ok || !res.body) {
        setError("Something broke on the server. Try again in a moment.");
        setHistory(history);
        setBusy(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let acc = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx = buf.indexOf("\n\n");
        while (idx !== -1) {
          const block = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          idx = buf.indexOf("\n\n");
          const lines = block.split("\n");
          const event = lines.find((l) => l.startsWith("event: "))?.slice(7) || "message";
          const dataLine = lines.find((l) => l.startsWith("data: "));
          if (!dataLine) continue;
          let data: SseData;
          try {
            data = JSON.parse(dataLine.slice(6)) as SseData;
          } catch {
            continue;
          }
          if (event === "meta") {
            if (Array.isArray(data.sources)) setSources(data.sources);
          } else if (event === "delta") {
            if (typeof data.text === "string") {
              acc += data.text;
              setStreaming(acc);
            }
          } else if (event === "done") {
            // handled below
          } else if (event === "error") {
            setError("That stopped halfway through. Try once more.");
          }
        }
      }

      setHistory((h) => [...h, { id: nextTurnId(), role: "assistant", content: acc }]);
      setStreaming("");
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Network error. Try again.");
      }
      setHistory(history);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function reset() {
    abortRef.current?.abort();
    setHistory([]);
    setStreaming("");
    setSources([]);
    setError(null);
  }

  return (
    <div className="ask">
      <div className="ask-log" aria-live="polite">
        <AnimatePresence initial={false}>
          {history.map((t) => (
            <motion.div
              key={t.id}
              className={t.role === "user" ? "ask-question" : "ask-answer"}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span className="sr-only">{t.role === "user" ? "You asked: " : "Answer: "}</span>
              {t.content}
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && <div className="ask-answer">{streaming || "Looking through my notes."}</div>}
        {sources.length > 0 && !busy && history.length > 0 && (
          <p className="t-meta muted">
            Sources:{" "}
            {[...new Set(sources.map((s) => s.source.split("/").pop()).filter(Boolean))]
              .slice(0, 4)
              .join(", ")}
          </p>
        )}
        {error && (
          <p className="ask-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <div ref={endRef} />

      <form
        className="ask-composer"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label htmlFor="ask-input" className="sr-only">
          Ask a question
        </label>
        <textarea
          id="ask-input"
          value={input}
          maxLength={MAX_INPUT}
          rows={2}
          disabled={busy}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Ask something about Daniel"
        />
        <div className="ask-actions">
          {history.length > 0 && (
            <button type="button" onClick={reset} className="btn btn-plain">
              Start over
            </button>
          )}
          <button type="submit" disabled={busy || !input.trim()} className="btn btn-solid">
            {busy ? "Sending" : "Send"}
          </button>
        </div>
      </form>

      {history.length === 0 && !busy && (
        <ul className="ask-starters">
          {starters.map((q) => (
            <li key={q}>
              <button type="button" onClick={() => send(q)} className="btn btn-soft">
                {q}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
