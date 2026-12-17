"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import RequireAuth from "@/components/RequireAuth";
import {
  listProjects,
  listKeys,
  createKey,
  revokeKey,
  type ProjectResponse,
  type APIKeyResponse,
} from "@/lib/api";
import {
  Activity,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Plus,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Trash2,
  Zap,
} from "lucide-react";

function KeysInner() {
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [keys, setKeys] = useState<APIKeyResponse[]>([]);
  const [projectId, setProjectId] = useState("");
  const [name, setName] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [showNewKey, setShowNewKey] = useState(true);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectData, keyData] = await Promise.all([listProjects(), listKeys()]);
      setProjects(projectData);
      setKeys(keyData);
      setProjectId((current) =>
        current && projectData.some((project) => project.id === current)
          ? current
          : projectData[0]?.id ?? ""
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to load API key data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectId || !name.trim()) return;

    setCreating(true);
    setError(null);
    setNotice(null);
    setNewKey(null);
    setCopied(false);

    try {
      const result = await createKey(projectId, name.trim(), isLive);
      setNewKey(result.full_key);
      setShowNewKey(true);
      setName("");
      setNotice("Your API key has been created. Copy it now; the full value is shown only once.");
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to generate the API key.");
    } finally {
      setCreating(false);
    }
  }

  async function onRevoke(id: string) {
    if (!window.confirm("Revoke this API key? Applications using it will stop authenticating.")) {
      return;
    }

    setRevokingId(id);
    setError(null);
    setNotice(null);
    try {
      await revokeKey(id);
      setNotice("API key revoked successfully.");
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to revoke this API key.");
    } finally {
      setRevokingId(null);
    }
  }

  async function copyNewKey() {
    if (!newKey) return;
    try {
      await navigator.clipboard.writeText(newKey);
      setCopied(true);
    } catch {
      setError("Clipboard access was blocked. Select and copy the key manually.");
    }
  }

  const activeKeys = keys.filter((key) => key.is_active).length;
  const revokedKeys = keys.length - activeKeys;

  return (
    <main className="min-h-screen bg-white px-4 py-7 text-[#111827] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 border-b border-[#E5E7EB] pb-7 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-[#374151]">
              <KeyRound className="h-3.5 w-3.5 text-[#2563EB]" />
              DEVELOPER SETTINGS
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              API keys
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280] sm:text-base">
              Create and manage secure credentials for your BoliBridge projects.
              Use a key to authenticate requests from your application.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#D1D5DB] bg-white px-4 text-sm font-semibold text-[#111827] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </section>

        {/* Key overview */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#6B7280]">Total keys</span>
              <span className="rounded-xl bg-[#F3F4F6] p-2 text-[#111827]">
                <Fingerprint className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">{loading ? "—" : keys.length}</p>
            <p className="mt-1 text-xs text-[#9CA3AF]">Across your projects</p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#6B7280]">Active keys</span>
              <span className="rounded-xl bg-[#F3F4F6] p-2 text-[#111827]">
                <ShieldCheck className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">{loading ? "—" : activeKeys}</p>
            <p className="mt-1 text-xs text-[#9CA3AF]">Ready to authenticate requests</p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#6B7280]">Revoked keys</span>
              <span className="rounded-xl bg-[#F3F4F6] p-2 text-[#111827]">
                <Clock3 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">{loading ? "—" : revokedKeys}</p>
            <p className="mt-1 text-xs text-[#9CA3AF]">No longer accepted</p>
          </div>
        </section>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-4 py-3 text-sm text-[#374151]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            {notice}
          </div>
        )}

        {/* Create key + security note */}
        <section className="grid items-start gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start gap-3">
              <div className="rounded-xl bg-[#F3F4F6] p-2.5 text-[#111827]">
                <Plus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#111827]">Generate a new key</h2>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Give your key a clear name so you can identify where it is used.
                </p>
              </div>
            </div>

            <form onSubmit={onCreate} className="space-y-4">
              <div>
                <label htmlFor="key-project" className="mb-1.5 block text-sm font-semibold text-[#374151]">
                  Project
                </label>
                <select
                  id="key-project"
                  value={projectId}
                  onChange={(event) => setProjectId(event.target.value)}
                  disabled={loading || projects.length === 0}
                  className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 disabled:bg-[#F9FAFB]"
                >
                  {projects.length === 0 && <option value="">No projects available</option>}
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
                {projects.length === 0 && !loading && (
                  <p className="mt-1.5 text-xs text-[#6B7280]">
                    Create a project first, then return here to generate its key.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="key-name" className="mb-1.5 block text-sm font-semibold text-[#374151]">
                  Key name
                </label>
                <input
                  id="key-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  maxLength={80}
                  placeholder="e.g. Website production"
                  className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                <input
                  type="checkbox"
                  checked={isLive}
                  onChange={(event) => setIsLive(event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#2563EB]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[#111827]">Create a live key</span>
                  <span className="mt-1 block text-xs leading-5 text-[#6B7280]">
                    {isLive
                      ? "Live credentials are intended for real application traffic."
                      : "Test credentials are suitable for development and integration checks."}
                  </span>
                </span>
                <span className={`ml-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${isLive ? "bg-[#111827] text-white" : "bg-[#E5E7EB] text-[#374151]"}`}>
                  {isLive ? "LIVE" : "TEST"}
                </span>
              </label>

              <button
                type="submit"
                disabled={!projectId || !name.trim() || creating || loading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#111827] px-5 text-sm font-bold text-white transition hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {creating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {creating ? "Generating..." : "Generate API key"}
                {!creating && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {newKey && (
              <div className="mt-5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                      <CheckCircle2 className="h-4 w-4 text-[#2563EB]" />
                      Your new key is ready
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#4B5563]">
                      Copy and store it securely. For security, the full key is shown only once.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewKey((value) => !value)}
                    className="rounded-lg p-1.5 text-[#374151] hover:bg-white"
                    aria-label={showNewKey ? "Hide API key" : "Show API key"}
                  >
                    {showNewKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <code className="min-w-0 flex-1 break-all rounded-lg border border-[#DBEAFE] bg-white px-3 py-3 text-xs text-[#111827]">
                    {showNewKey ? newKey : "•".repeat(28)}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyNewKey()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#111827] px-4 text-sm font-semibold text-white transition hover:bg-[#1F2937]"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy key"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => { setNewKey(null); setShowNewKey(true); setCopied(false); }}
                  className="mt-3 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  I have saved my key
                </button>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-5 w-5 text-[#111827]" />
              <h2 className="text-base font-bold text-[#111827]">Keep your keys secure</h2>
            </div>
            <ul className="mt-4 space-y-4">
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827]">Never expose secret keys</p>
                  <p className="mt-1 text-xs leading-5 text-[#6B7280]">Keep keys on your server. Do not place them in browser code or public repositories.</p>
                </div>
              </li>
              <li className="flex gap-3">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827]">Rotate when needed</p>
                  <p className="mt-1 text-xs leading-5 text-[#6B7280]">Create a replacement key and update your application before revoking the old one.</p>
                </div>
              </li>
              <li className="flex gap-3">
                <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827]">Revoke unused keys</p>
                  <p className="mt-1 text-xs leading-5 text-[#6B7280]">Disable credentials that are no longer required or may have been exposed.</p>
                </div>
              </li>
            </ul>
            <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-white p-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#374151]">
                <CircleHelp className="h-4 w-4 text-[#2563EB]" />
                One-time visibility
              </p>
              <p className="mt-1 text-xs leading-5 text-[#6B7280]">
                The complete secret is returned when you generate it. Existing keys display only their prefix.
              </p>
            </div>
          </aside>
        </section>

        {/* API key inventory */}
        <section className="rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E5E7EB] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">Your API keys</h2>
              <p className="mt-1 text-sm text-[#6B7280]">Review credentials and revoke access when required.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-xs font-semibold text-[#374151]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              {keys.length} {keys.length === 1 ? "key" : "keys"} total
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-16 animate-pulse rounded-xl bg-[#F3F4F6]" />
              ))}
            </div>
          ) : keys.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] text-[#111827]">
                <KeyRound className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#111827]">No API keys yet</h3>
              <p className="mt-1 text-sm text-[#6B7280]">Generate your first key to connect an application.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {keys.map((key) => (
                <div key={key.id} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#FAFAFA] sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 rounded-xl bg-[#F3F4F6] p-2.5 text-[#111827]">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#111827]">{key.name}</p>
                      <p className="mt-1 break-all font-mono text-xs text-[#6B7280]">
                        {key.prefix}…{key.id.slice(0, 8)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pl-12 sm:pl-0">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${key.is_active ? "bg-[#EFF6FF] text-[#1D4ED8]" : "bg-[#F3F4F6] text-[#6B7280]"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${key.is_active ? "bg-[#2563EB]" : "bg-[#9CA3AF]"}`} />
                      {key.is_active ? "Active" : "Revoked"}
                    </span>
                    {key.is_active && (
                      <button
                        type="button"
                        onClick={() => void onRevoke(key.id)}
                        disabled={revokingId === key.id}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 text-xs font-semibold text-[#374151] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                      >
                        {revokingId === key.id ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* How it works */}
        <section className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2563EB]">FROM KEY TO RESPONSE</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111827]">How API authentication works</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280]">
              Your application sends a request with its API key. BoliBridge verifies the credential,
              processes the request through the selected service, and returns a response.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-7">
            <div className="grid gap-3 md:grid-cols-4 md:gap-0">
              <div className="flow-node relative rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#E5E7EB] p-2 text-[#111827]"><Code2 className="h-4 w-4" /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">01</span>
                </div>
                <p className="mt-4 text-sm font-bold text-[#111827]">Your application</p>
                <p className="mt-1 text-xs leading-5 text-[#6B7280]">Backend or server prepares the API request.</p>
                <div className="flow-pulse mt-4 h-1 w-10 rounded-full bg-[#2563EB]" />
                <div className="hidden md:block absolute -right-4 top-1/2 z-10 -translate-y-1/2 text-[#9CA3AF]"><ArrowRight className="h-5 w-5" /></div>
              </div>
              <div className="flow-node relative rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#E5E7EB] p-2 text-[#111827]"><KeyRound className="h-4 w-4" /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">02</span>
                </div>
                <p className="mt-4 text-sm font-bold text-[#111827]">API key</p>
                <p className="mt-1 text-xs leading-5 text-[#6B7280]">Credential is sent securely in the request header.</p>
                <div className="flow-pulse flow-delay-1 mt-4 h-1 w-10 rounded-full bg-[#2563EB]" />
                <div className="hidden md:block absolute -right-4 top-1/2 z-10 -translate-y-1/2 text-[#9CA3AF]"><ArrowRight className="h-5 w-5" /></div>
              </div>
              <div className="flow-node relative rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#E5E7EB] p-2 text-[#111827]"><ShieldCheck className="h-4 w-4" /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">03</span>
                </div>
                <p className="mt-4 text-sm font-bold text-[#111827]">Authentication</p>
                <p className="mt-1 text-xs leading-5 text-[#6B7280]">BoliBridge checks the key before processing.</p>
                <div className="flow-pulse flow-delay-2 mt-4 h-1 w-10 rounded-full bg-[#2563EB]" />
                <div className="hidden md:block absolute -right-4 top-1/2 z-10 -translate-y-1/2 text-[#9CA3AF]"><ArrowRight className="h-5 w-5" /></div>
              </div>
              <div className="flow-node rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#E5E7EB] p-2 text-[#111827]"><Zap className="h-4 w-4" /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">04</span>
                </div>
                <p className="mt-4 text-sm font-bold text-[#111827]">API response</p>
                <p className="mt-1 text-xs leading-5 text-[#6B7280]">The enabled service returns its result to your app.</p>
                <div className="flow-pulse flow-delay-3 mt-4 h-1 w-10 rounded-full bg-[#2563EB]" />
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827]">A request, authenticated end to end</p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">Keep the secret on your server, never in client-side code.</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#374151]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2563EB]" />
                Request flow
              </span>
            </div>
          </div>
        </section>

        {/* Quick integration example */}
        <section className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2563EB]">QUICK INTEGRATION</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111827]">Connect with a simple request</h2>
            <p className="mt-2 text-sm leading-6 text-[#6B7280]">
              Add your key as a Bearer token in the Authorization header when calling an API endpoint.
              The example shows the authentication pattern for the STT endpoint.
            </p>
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <Terminal className="mt-0.5 h-5 w-5 shrink-0 text-[#111827]" />
              <p className="text-xs leading-5 text-[#6B7280]">
                Replace the placeholder with your secret key. Do not commit real credentials to source control.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#111827] shadow-sm">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#9CA3AF]" />
                <span className="h-2 w-2 rounded-full bg-[#6B7280]" />
                <span className="h-2 w-2 rounded-full bg-[#4B5563]" />
                <span className="ml-2 text-xs font-medium text-[#D1D5DB]">Authentication example</span>
              </div>
              <span className="rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-[#E5E7EB]">HTTP</span>
            </div>
            <pre className="overflow-x-auto p-5 text-xs leading-7 text-[#E5E7EB] sm:p-6"><code><span className="text-[#93C5FD]">POST</span> /v1/stt/transcribe{"\n"}<span className="text-[#9CA3AF]">Host:</span> your-api-host{"\n"}<span className="text-[#9CA3AF]">Authorization:</span> <span className="text-[#BFDBFE]">Bearer YOUR_API_KEY</span>{"\n"}<span className="text-[#9CA3AF]">Content-Type:</span> multipart/form-data{"\n\n"}<span className="text-[#9CA3AF]">Body:</span>{"\n"}  file: audio.wav</code></pre>
            <div className="border-t border-white/10 px-5 py-3">
              <p className="text-[11px] text-[#9CA3AF]">Example format only — use the API host configured for your deployment.</p>
            </div>
          </div>
        </section>

        <footer className="flex flex-col justify-between gap-2 border-t border-[#E5E7EB] pt-5 text-xs text-[#9CA3AF] sm:flex-row">
          <span>BoliBridge AI · API access management</span>
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" /> Keep your credentials private</span>
        </footer>
      </div>

      <style jsx>{`
        .flow-node {
          animation: flowLift 5s ease-in-out infinite;
        }
        .flow-node:nth-child(2) { animation-delay: .35s; }
        .flow-node:nth-child(3) { animation-delay: .7s; }
        .flow-node:nth-child(4) { animation-delay: 1.05s; }
        .flow-pulse {
          transform-origin: left center;
          animation: flowSignal 2.2s ease-in-out infinite;
        }
        .flow-delay-1 { animation-delay: .35s; }
        .flow-delay-2 { animation-delay: .7s; }
        .flow-delay-3 { animation-delay: 1.05s; }
        @keyframes flowLift {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes flowSignal {
          0%, 100% { opacity: .35; transform: scaleX(.45); }
          50% { opacity: 1; transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .flow-node, .flow-pulse { animation: none; }
        }
      `}</style>
    </main>
  );
}

export default function KeysPage() {
  return (
    <RequireAuth>
      <KeysInner />
    </RequireAuth>
  );
}
