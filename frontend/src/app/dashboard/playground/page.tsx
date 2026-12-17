
"use client";

import { useEffect, useRef, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import {
  transcribeAudio,
  synthesizeSpeech,
  getSavedApiKey,
  listKeys,
  removeSavedApiKey,
  ApiError,
  type STTResponse,
  type TTSResponse,
} from "@/lib/api";

type Tab = "stt" | "tts";
type Language = "ar" | "hi" | "en";

const LANGUAGE_OPTIONS: {
  value: Language;
  label: string;
  native: string;
}[] = [
  { value: "ar", label: "Arabic", native: "العربية" },
  { value: "hi", label: "Hindi", native: "हिन्दी" },
  { value: "en", label: "English", native: "English" },
];

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "Not provided";
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return mins
    ? `${mins}m ${secs}s`
    : `${seconds.toFixed(2)}s`;
}

function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "Not provided";

  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    return `HTTP ${error.status}: ${error.message}`;
  }

  if (error instanceof TypeError) {
    return "Network error. Please check that the backend is running and try again.";
  }

  return error instanceof Error ? error.message : fallback;
}

function downloadTextFile(filename: string, text: string) {
  const blob = new Blob([text], {
    type: "text/plain;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

function LanguageSelect({
  value,
  onChange,
}: {
  value: Language;
  onChange: (value: Language) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
        Language
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={(event) =>
            onChange(event.target.value as Language)
          }
          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        >
          {LANGUAGE_OPTIONS.map((language) => (
            <option key={language.value} value={language.value}>
              {language.label} · {language.native}
              {language.value !== "ar"
                ? " — Coming soon"
                : " — Available"}
            </option>
          ))}
        </select>

        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
          ▾
        </span>
      </div>
    </div>
  );
}

function WaveVisualizer({ active }: { active: boolean }) {
  return (
    <div
      className={`flex h-20 items-center justify-center gap-1.5 overflow-hidden rounded-2xl border ${
        active
          ? "border-blue-200 bg-blue-50/80"
          : "border-slate-200 bg-slate-50"
      }`}
      aria-label={
        active ? "Audio is playing" : "Audio waveform visualizer"
      }
    >
      {Array.from({ length: 30 }, (_, index) => (
        <span
          key={index}
          className={`w-1.5 rounded-full ${
            active ? "wave-bar wave-bar-active" : "wave-bar wave-bar-idle"
          }`}
          style={{
            height: `${
              active
                ? 18 + ((index * 17) % 48)
                : 8 + ((index * 7) % 12)
            }px`,
            animationDelay: `${index * 0.045}s`,
          }}
        />
      ))}
    </div>
  );
}

function PlaygroundInner() {
  const [tab, setTab] = useState<Tab>("stt");
  const [fullKey, setFullKey] = useState("");
  const [savedKeyName, setSavedKeyName] = useState("");
  const [keySource, setKeySource] = useState<
    "saved" | "manual" | "none"
  >("none");
  const [checkingKey, setCheckingKey] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadSavedKey() {
      try {
        const saved = getSavedApiKey();

        if (!saved) return;

        const keys = await listKeys();

        if (cancelled) return;

        const activeKey = keys.find(
          (key) => key.id === saved.id && key.is_active
        );

        if (activeKey) {
          setFullKey(saved.full_key);
          setSavedKeyName(saved.name);
          setKeySource("saved");
        } else {
          removeSavedApiKey();
        }
      } catch {
        // Manual API key entry remains available.
      } finally {
        if (!cancelled) {
          setCheckingKey(false);
        }
      }
    }

    loadSavedKey();

    return () => {
      cancelled = true;
    };
  }, []);

  function onManualKeyChange(value: string) {
    setFullKey(value);
    setKeySource(value.trim() ? "manual" : "none");
    setSavedKeyName("");
  }

  function onRemoveSavedKey() {
    removeSavedApiKey();
    setFullKey("");
    setSavedKeyName("");
    setKeySource("none");
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-7 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Developer workspace
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Voice AI Playground
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Test speech-to-text and text-to-speech, listen to generated
              audio, and export your results from one workspace.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            API-connected workspace
          </div>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="min-w-0">
            <div className="mb-5 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              <button
                type="button"
                onClick={() => setTab("stt")}
                className={`flex items-center justify-center gap-3 rounded-xl px-3 py-4 text-left transition ${
                  tab === "stt"
                    ? "bg-slate-950 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${
                    tab === "stt" ? "bg-white/10" : "bg-slate-100"
                  }`}
                >
                  ♫
                </span>

                <span>
                  <span className="block text-sm font-bold">
                    Voice to Text
                  </span>
                  <span
                    className={`mt-0.5 block text-xs ${
                      tab === "stt" ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    Speech recognition
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab("tts")}
                className={`flex items-center justify-center gap-3 rounded-xl px-3 py-4 text-left transition ${
                  tab === "tts"
                    ? "bg-slate-950 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${
                    tab === "tts" ? "bg-white/10" : "bg-slate-100"
                  }`}
                >
                  ▣
                </span>

                <span>
                  <span className="block text-sm font-bold">
                    Text to Voice
                  </span>
                  <span
                    className={`mt-0.5 block text-xs ${
                      tab === "tts" ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    Speech synthesis
                  </span>
                </span>
              </button>
            </div>

            {tab === "stt" ? (
              <STTPanel apiKey={fullKey} />
            ) : (
              <TTSPanel apiKey={fullKey} />
            )}
          </section>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold text-slate-900">
                  API authentication
                </h2>

                {keySource === "saved" ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    Connected
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                    {keySource === "manual"
                      ? "Manual key"
                      : "Not connected"}
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Your API key authenticates requests to the speech endpoints.
              </p>

              {checkingKey ? (
                <div className="mt-4 h-12 animate-pulse rounded-xl bg-slate-100" />
              ) : keySource === "saved" ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-sm font-bold text-emerald-900">
                    {savedKeyName}
                  </p>

                  <p className="mt-1 break-all font-mono text-xs text-emerald-800">
                    {fullKey.slice(0, 12)}••••••••••••
                  </p>

                  <button
                    type="button"
                    onClick={onRemoveSavedKey}
                    className="mt-3 text-xs font-bold text-red-600 hover:text-red-700"
                  >
                    Disconnect saved key
                  </button>
                </div>
              ) : (
                <>
                  <label className="mt-4 block text-xs font-bold text-slate-600">
                    Paste API key
                  </label>

                  <input
                    type="password"
                    value={fullKey}
                    onChange={(event) =>
                      onManualKeyChange(event.target.value)
                    }
                    placeholder="sk_test_..."
                    autoComplete="off"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Create a key from{" "}
                    <a
                      href="/dashboard/keys"
                      className="font-bold text-blue-700 hover:underline"
                    >
                      API Keys
                    </a>.
                  </p>
                </>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-slate-900">
                Current engine support
              </h2>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Arabic STT</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                    Available
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Arabic TTS</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                    Available
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    Hindi / English
                  </span>
                  <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                    Coming soon
                  </span>
                </div>
              </div>

              <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
                The current speech endpoints are configured for Arabic.
                Hindi and English are planned options and are not enabled
                for generation yet.
              </p>
            </section>

            <section className="rounded-2xl bg-slate-950 p-5 text-white shadow-sm">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-blue-300">
                Studio tip
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-300">
                Use a clear audio recording for transcription. For voice
                generation, try a short Arabic sentence first.
              </p>
            </section>
          </aside>
        </div>

        <p className="mt-7 text-center text-xs leading-5 text-slate-400">
          Keep API keys private. A manually entered key is used for this
          session and is not saved by this page.
        </p>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          .print-sheet,
          .print-sheet * {
            visibility: visible !important;
          }

          .print-sheet {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 20mm !important;
            box-shadow: none !important;
          }
        }

        @keyframes voice-wave {
          0%,
          100% {
            transform: scaleY(0.28);
            opacity: 0.55;
          }

          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }

        .wave-bar {
          display: block;
          transform-origin: center;
          transition: background-color 0.2s ease;
        }

        .wave-bar-idle {
          background: #cbd5e1;
        }

        .wave-bar-active {
          background: #2563eb;
          animation: voice-wave 0.78s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}

function STTPanel({ apiKey }: { apiKey: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState<Language>("ar");
  const [result, setResult] = useState<STTResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!file || !apiKey.trim() || busy) return;

    if (language !== "ar") {
      setError(
        "Hindi aur English STT abhi backend model mein enabled nahi hain. Filhaal Arabic select karein."
      );
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);

    try {
      const response = await transcribeAudio(apiKey.trim(), file);
      setResult(response);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, "Transcription failed")
      );
    } finally {
      setBusy(false);
    }
  }

  function acceptFile(nextFile?: File) {
    if (!nextFile) return;

    if (!nextFile.type.startsWith("audio/")) {
      setError("Please choose a valid audio file.");
      return;
    }

    setFile(nextFile);
    setResult(null);
    setError(null);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
              Speech recognition
            </div>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Convert voice into text
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Upload an audio recording and get its transcription.
            </p>
          </div>

          <span className="w-fit rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            Arabic model available
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <LanguageSelect
            value={language}
            onChange={setLanguage}
          />

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Input type
            </label>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
              Audio file · Upload
            </div>
          </div>
        </div>

        {language !== "ar" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-800">
            {language === "hi" ? "Hindi" : "English"} is shown as a planned
            option. The current STT endpoint is configured for Arabic only.
          </div>
        )}

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            acceptFile(event.dataTransfer.files?.[0]);
          }}
          className={`mt-5 rounded-2xl border-2 border-dashed p-7 text-center transition ${
            dragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-2xl text-blue-700 shadow-sm">
            ♫
          </div>

          <p className="mt-4 text-sm font-bold text-slate-800">
            {file ? file.name : "Drop your audio file here"}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {file
              ? `${formatFileSize(file.size)} · ${file.type || "Audio"}`
              : "or browse files from your computer"}
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:text-blue-700"
          >
            Browse audio
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(event) => {
              acceptFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>

        {file && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {formatFileSize(file.size)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setResult(null);
                setError(null);
              }}
              className="text-xs font-bold text-red-600 hover:underline"
            >
              Remove file
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            A valid API key is required to run transcription.
          </p>

          <button
            type="submit"
            disabled={
              !file ||
              !apiKey.trim() ||
              busy ||
              language !== "ar"
            }
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Transcribing...
              </>
            ) : (
              "Transcribe audio"
            )}
          </button>
        </div>
      </section>

      {result && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                Transcription complete
              </div>

              <h3 className="mt-1 text-lg font-bold text-slate-950">
                Recognized text
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
              >
                Print / Save PDF
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    "bolibridge-transcript.txt",
                    result.text || ""
                  )
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
              >
                ↓ Download TXT
              </button>
            </div>
          </div>

          <div className="bg-slate-100 p-4 sm:p-6">
            <article className="print-sheet mx-auto min-h-[360px] max-w-[680px] bg-white p-7 shadow-sm sm:p-10">
              <div className="border-b border-slate-200 pb-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-700">
                  BoliBridge AI · Speech transcript
                </p>

                <h4 className="mt-2 text-xl font-bold text-slate-950">
                  Transcription result
                </h4>
              </div>

              <p
                className="mt-7 whitespace-pre-wrap text-base leading-8 text-slate-800"
                dir={result.language === "ar" ? "rtl" : "auto"}
              >
                {result.text || "No text was returned by the model."}
              </p>

              <div className="mt-12 border-t border-slate-100 pt-4 text-xs leading-6 text-slate-400">
                <div>Language: {result.language || "Not provided"}</div>
                <div>Model: {result.model || "Not provided"}</div>
                <div>
                  Audio duration: {formatDuration(result.duration_seconds)}
                </div>
                <div>Request ID: {result.request_id || "Not provided"}</div>
              </div>
            </article>
          </div>

          <div className="grid gap-3 border-t border-slate-100 p-4 sm:grid-cols-3">
            <Spec
              label="Audio duration"
              value={formatDuration(result.duration_seconds)}
            />

            <Spec
              label="Detected language"
              value={result.language || "Not provided"}
            />

            <Spec
              label="Recognition model"
              value={result.model || "Not provided"}
            />

            <Spec
              label="Request ID"
              value={result.request_id || "Not provided"}
            />
          </div>
        </section>
      )}
    </form>
  );
}

function TTSPanel({ apiKey }: { apiKey: string }) {
  const [text, setText] = useState(
    "مرحبا، كيف حالك اليوم؟"
  );

  const [language, setLanguage] = useState<Language>("ar");
  const [result, setResult] = useState<TTSResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    return () => {
      if (result?.audioUrl) {
        URL.revokeObjectURL(result.audioUrl);
      }
    };
  }, [result?.audioUrl]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!text.trim() || !apiKey.trim() || busy) return;

    if (language !== "ar") {
      setError(
        "Hindi aur English TTS abhi backend model mein enabled nahi hain. Filhaal Arabic select karein."
      );
      return;
    }

    setBusy(true);
    setError(null);
    setPlaying(false);

    try {
      const response = await synthesizeSpeech(
        apiKey.trim(),
        text.trim(),
        "toy-1"
      );

      setResult(response);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, "Speech synthesis failed")
      );
    } finally {
      setBusy(false);
    }
  }

  const characterCount = text.length;

  const canGenerate =
    !!text.trim() &&
    !!apiKey.trim() &&
    !busy &&
    language === "ar" &&
    characterCount <= 200;

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
              Speech synthesis
            </div>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Turn your text into voice
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Write or paste text, generate speech, listen, and download
              the audio.
            </p>
          </div>

          <span className="w-fit rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            Arabic TTS model available
          </span>
        </div>

        <div className="mt-6">
          <LanguageSelect
            value={language}
            onChange={setLanguage}
          />
        </div>

        {language !== "ar" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-800">
            {language === "hi" ? "Hindi" : "English"} TTS is planned
            but not enabled in the current backend. Choose Arabic to
            generate audio with the connected model.
          </div>
        )}

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="text-sm font-bold text-slate-700">
              Text to speak
            </label>

            <span className="text-xs tabular-nums text-slate-400">
              {characterCount}/200
            </span>
          </div>

          <textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value.slice(0, 200));
              setError(null);
            }}
            maxLength={200}
            rows={7}
            dir={language === "ar" ? "rtl" : "auto"}
            className="w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-4 text-base leading-8 text-slate-800 outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            placeholder="Type or paste the text you want to convert into speech..."
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Maximum 200 characters in this studio</span>

            <button
              type="button"
              onClick={() => {
                setText("");
                setResult(null);
                setError(null);
              }}
              className="font-semibold text-slate-500 hover:text-red-600"
            >
              Clear text
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Generation uses your connected API key and wallet units.
          </p>

          <button
            type="submit"
            disabled={!canGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Generating voice...
              </>
            ) : (
              "✦ Generate voice"
            )}
          </button>
        </div>
      </section>

      {result && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                Generation complete
              </div>

              <h3 className="mt-1 text-lg font-bold text-slate-950">
                Your generated voice
              </h3>
            </div>

            <a
              href={result.audioUrl}
              download={`bolibridge-voice-${result.requestId || "output"}.wav`}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              ↓ Download WAV
            </a>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <WaveVisualizer active={playing} />

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Audio player
                </span>

                <span
                  className={`text-xs font-bold ${
                    playing ? "text-blue-700" : "text-slate-400"
                  }`}
                >
                  {playing ? "Playing audio" : "Ready to play"}
                </span>
              </div>

              <audio
                ref={audioRef}
                controls
                src={result.audioUrl}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                onError={() => {
                  setPlaying(false);
                  setError("Audio playback failed. Please generate the audio again.");
                }}
                className="w-full"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Spec
                label="Audio duration"
                value={formatDuration(result.duration)}
              />

              <Spec
                label="Usage cost"
                value={`${result.cost} units`}
              />

              <Spec
                label="Audio format"
                value={result.format || "WAV"}
              />

              <Spec
                label="File size"
                value={formatFileSize(result.fileSize)}
              />

              <Spec
                label="TTS model"
                value={result.model || "Not provided"}
              />

              <Spec
                label="Request ID"
                value={result.requestId || "Not provided"}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  A4 document preview
                </div>

                <div className="mt-1 text-sm font-bold text-slate-900">
                  Text used for voice generation
                </div>
              </div>

              <div className="bg-slate-100 p-3 sm:p-5">
                <article className="print-sheet mx-auto min-h-[300px] max-w-[680px] bg-white p-7 shadow-sm sm:p-10">
                  <div className="border-b border-slate-200 pb-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-700">
                      BoliBridge AI · Generated speech
                    </p>

                    <h4 className="mt-2 text-xl font-bold text-slate-950">
                      Voice script
                    </h4>
                  </div>

                  <p
                    className="mt-7 whitespace-pre-wrap text-base leading-8 text-slate-800"
                    dir="rtl"
                  >
                    {text}
                  </p>

                  <div className="mt-12 border-t border-slate-100 pt-4 text-xs leading-6 text-slate-400">
                    <div>Language: Arabic</div>
                    <div>Duration: {formatDuration(result.duration)}</div>
                    <div>Format: {result.format || "WAV"}</div>
                    <div>Model: {result.model || "Not provided"}</div>
                    <div>Request ID: {result.requestId || "Not provided"}</div>
                  </div>
                </article>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                >
                  Print / Save PDF
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      "bolibridge-voice-script.txt",
                      text
                    )
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                >
                  ↓ Download text
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard?.writeText(text)
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                >
                  Copy text
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </form>
  );
}

function Spec({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

export default function PlaygroundPage() {
  return (
    <RequireAuth>
      <PlaygroundInner />
    </RequireAuth>
  );
}
