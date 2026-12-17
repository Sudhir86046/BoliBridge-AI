
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Copy,
  Check,
  Terminal,
  KeyRound,
  FolderKanban,
  Mic2,
  Volume2,
  AlertCircle,
  ChevronRight,
  Code2,
} from "lucide-react";
import RequireAuth from "@/components/RequireAuth";

const BASE_URL = "http://localhost:8000";

const sections = [
  { id: "introduction", label: "Introduction", icon: BookOpen },
  { id: "authentication", label: "Authentication", icon: KeyRound },
  { id: "quick-start", label: "Quick Start", icon: Terminal },
  { id: "projects", label: "Projects API", icon: FolderKanban },
  { id: "keys", label: "API Keys", icon: KeyRound },
  { id: "stt", label: "Speech-to-Text", icon: Mic2 },
  { id: "tts", label: "Text-to-Speech", icon: Volume2 },
  { id: "errors", label: "Error Codes", icon: AlertCircle },
];

function CodeExample({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#111827]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Code2 size={15} />
          Request example
        </div>
        <button
          onClick={copyCode}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 text-[12px] leading-7 text-slate-200 sm:text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <span
        className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
          method === "GET"
            ? "bg-blue-50 text-blue-700"
            : method === "DELETE"
            ? "bg-red-50 text-red-700"
            : "bg-emerald-50 text-emerald-700"
        }`}
      >
        {method}
      </span>
      <code className="text-sm font-bold text-slate-900">{path}</code>
      <span className="w-full text-xs text-slate-500 sm:w-auto sm:ml-auto">
        {description}
      </span>
    </div>
  );
}

function DocsInner() {
  const [activeSection, setActiveSection] = useState("introduction");

  function navigateTo(id: string) {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className="space-y-7 pb-12 text-slate-900">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="flex items-center gap-2 text-blue-600">
          <BookOpen size={20} />
          <span className="text-xs font-bold uppercase tracking-[0.18em]">
            Developer Documentation
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          BoliBridge AI API Docs
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
          Integrate speech recognition and voice generation into your
          applications using the BoliBridge AI API. This documentation
          describes the currently implemented API endpoints.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold">
            API Version 0.1.0
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            Arabic STT / TTS
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold">
            REST API
          </span>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-28">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Documentation
          </p>

          <nav className="space-y-1">
            {sections.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={17} />
                  {item.label}
                  <ChevronRight size={14} className="ml-auto" />
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">
          <section id="introduction" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">1. Introduction</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              BoliBridge AI provides REST endpoints for speech processing.
              The current backend exposes Arabic Speech-to-Text and
              Text-to-Speech services.
            </p>

            <h3 className="mt-6 text-sm font-bold">Base URL</h3>
            <CodeExample code={BASE_URL} />

            <p className="mt-3 text-xs text-slate-500">
              This URL is for local development. Use your deployed API
              URL when accessing a hosted environment.
            </p>
          </section>

          <section id="authentication" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">2. Authentication</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              STT and TTS requests require an API key in the Authorization
              header. Create a key from your dashboard.
            </p>

            <CodeExample code={`Authorization: Bearer sk_test_YOUR_API_KEY`} />

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-bold text-blue-700">TEST KEY</p>
                <code className="mt-2 block text-sm">sk_test_...</code>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-bold text-emerald-700">LIVE KEY</p>
                <code className="mt-2 block text-sm">sk_live_...</code>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              Keep your full API key private. The full key is returned
              only once when it is created.
            </p>

            <Link
              href="/dashboard/keys"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:underline"
            >
              Manage API Keys <ChevronRight size={16} />
            </Link>
          </section>

          <section id="quick-start" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">3. Quick Start</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Start by creating a project, generating an API key, and
              sending an authenticated request.
            </p>

            <div className="mt-5 space-y-3">
              {[
                "Sign in to your BoliBridge AI account.",
                "Create a project in your workspace.",
                "Generate a test API key for that project.",
                "Use the key in your API Authorization header.",
              ].map((step, index) => (
                <div key={step} className="flex gap-3 rounded-xl bg-slate-50 p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-700">{step}</p>
                </div>
              ))}
            </div>

            <CodeExample code={`curl -X POST "${BASE_URL}/v1/stt/transcribe" \\
  -H "Authorization: Bearer sk_test_YOUR_API_KEY" \\
  -F "file=@audio.wav"`} />
          </section>

          <section id="projects" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">4. Projects API</h2>
            <p className="mt-3 text-sm text-slate-600">
              Project endpoints use your logged-in account's user JWT
              Bearer token, not an API key.
            </p>

            <div className="mt-5 space-y-3">
              <Endpoint method="POST" path="/v1/projects" description="Create a project" />
              <Endpoint method="GET" path="/v1/projects" description="List your projects" />
            </div>

            <h3 className="mt-6 text-sm font-bold">Create project request</h3>
            <CodeExample code={`{
  "name": "My Voice App",
  "description": "Speech integration project"
}`} />

            <p className="mt-3 text-xs text-slate-500">
              Request fields are based on the ProjectCreate schema.
              Check the backend OpenAPI schema for the exact field requirements.
            </p>
          </section>

          <section id="keys" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">5. API Keys</h2>
            <p className="mt-3 text-sm text-slate-600">
              API key management endpoints use your logged-in account's
              user JWT Bearer token.
            </p>

            <div className="mt-5 space-y-3">
              <Endpoint method="POST" path="/v1/keys" description="Create an API key" />
              <Endpoint method="GET" path="/v1/keys" description="List API keys" />
              <Endpoint method="DELETE" path="/v1/keys/{key_id}" description="Revoke an API key" />
            </div>

            <h3 className="mt-6 text-sm font-bold">Create key request</h3>
            <CodeExample code={`{
  "project_id": "YOUR_PROJECT_UUID",
  "name": "My Test Key",
  "is_live": false
}`} />

            <p className="mt-3 text-sm leading-6 text-slate-600">
              The creation response includes full_key. Save it securely
              because it is shown only once. The list endpoint does not
              return the full secret.
            </p>
          </section>

          <section id="stt" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">6. Speech-to-Text API</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Convert an uploaded audio file into text using the currently
              configured Arabic speech recognition model.
            </p>

            <div className="mt-5">
              <Endpoint method="POST" path="/v1/stt/transcribe" description="Transcribe audio" />
            </div>

            <h3 className="mt-6 text-sm font-bold">Request format</h3>
            <p className="mt-2 text-sm text-slate-600">
              Content-Type: multipart/form-data
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Required field: <code className="font-bold">file</code> — audio file.
            </p>

            <h3 className="mt-6 text-sm font-bold">cURL example</h3>
            <CodeExample code={`curl -X POST "${BASE_URL}/v1/stt/transcribe" \\
  -H "Authorization: Bearer sk_test_YOUR_API_KEY" \\
  -F "file=@audio.wav"`} />

            <h3 className="mt-6 text-sm font-bold">Example JSON response</h3>
            <CodeExample code={`{
  "text": "Recognized speech",
  "language": "ar",
  "duration_seconds": 1.23,
  "model": "bolibridge-whisper-arabic-v1",
  "request_id": "example-request-id"
}`} />

            <p className="mt-4 text-sm text-slate-600">
              The current endpoint is configured for Arabic transcription.
              Automatic language detection and Hindi/English transcription
              are not documented as available features.
            </p>
          </section>

          <section id="tts" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">7. Text-to-Speech API</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Convert text into a WAV audio response using the currently
              configured Arabic text-to-speech model.
            </p>

            <div className="mt-5">
              <Endpoint method="POST" path="/v1/tts/synthesize" description="Generate speech audio" />
            </div>

            <h3 className="mt-6 text-sm font-bold">Request JSON</h3>
            <p className="mt-2 text-sm text-slate-600">
              Text must contain between 1 and 200 characters.
            </p>
            <CodeExample code={`{
  "text": "مرحبا بكم",
  "voice": "toy-1"
}`} />

            <h3 className="mt-6 text-sm font-bold">cURL example</h3>
            <CodeExample code={`curl -X POST "${BASE_URL}/v1/tts/synthesize" \\
  -H "Authorization: Bearer sk_test_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"text":"مرحبا بكم","voice":"toy-1"}' \\
  --output speech.wav`} />

            <h3 className="mt-6 text-sm font-bold">Response</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Successful requests return audio/wav binary data.
              Response metadata includes X-Model, X-Duration-Seconds,
              X-Cost-Units, and X-Request-Id headers.
            </p>

            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-800">Voice parameter note</p>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                The API accepts the voice field, but the current service
                does not use it to select different voices.
              </p>
            </div>
          </section>

          <section id="errors" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold">8. Error Codes</h2>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[440px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["400", "Invalid request or input"],
                    ["401", "Missing, invalid or revoked API key"],
                    ["402", "Insufficient wallet balance / billing failure"],
                    ["404", "Project or key not found"],
                    ["500", "Internal synthesis or server error"],
                    ["503", "Speech model unavailable"],
                  ].map(([status, meaning]) => (
                    <tr key={status}>
                      <td className="px-3 py-3 font-bold">{status}</td>
                      <td className="px-3 py-3 text-slate-600">{meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-blue-100 bg-blue-50/50 p-6">
            <h2 className="text-lg font-bold">Continue building</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Test your existing speech endpoints in the developer playground.
            </p>
            <Link
              href="/dashboard/playground"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              Open Playground <ChevronRight size={16} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function DocsPage() {
  return (
    <RequireAuth>
      <DocsInner />
    </RequireAuth>
  );
}
