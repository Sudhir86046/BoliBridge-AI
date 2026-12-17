
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  createProject,
  listProjects,
  type ProjectResponse,
} from "@/lib/api";
import {
  FolderKanban,
  Plus,
  Search,
  RefreshCw,
  CalendarDays,
  Copy,
  Check,
  X,
  Sparkles,
  AudioLines,
  Mic2,
  Volume2,
  KeyRound,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  Zap,
  Code2,
  Layers3,
  CircleHelp,
  CheckCircle2,
  AlertCircle,
  Workflow,
  FileAudio,
  Languages,
  ArrowUpRight,
  Command,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const faqs = [
  {
    question: "What is a project in BoliBridge AI?",
    answer:
      "A project is a workspace for organizing an application or voice AI integration. You can create projects and manage their API keys separately.",
  },
  {
    question: "How do I connect a project to my application?",
    answer:
      "Create a project, open API Keys, select that project and create an API key. Use the key with the supported BoliBridge API endpoints from your backend.",
  },
  {
    question: "Which Speech-to-Text languages are currently supported?",
    answer:
      "The current Speech-to-Text engine is Whisper. The platform currently exposes Arabic, Hindi and English as the available STT languages.",
  },
  {
    question: "Which Text-to-Speech languages can I use?",
    answer:
      "The currently configured TTS engine is MMS-Arabic, with Arabic support. Hindi and English TTS are marked Coming Soon until their engines are configured.",
  },
  {
    question: "Can one project use both STT and TTS?",
    answer:
      "A project can organize your application integration for both workflows. STT converts uploaded audio into text, while TTS converts submitted text into generated audio, subject to the currently available engine support.",
  },
  {
    question: "Can I create multiple API keys?",
    answer:
      "API keys are managed from the API Keys page and associated with a selected project. You can create and manage keys using the existing key management controls.",
  },
];

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ProjectsInner() {
  const [items, setItems] = useState<ProjectResponse[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function loadProjects() {
    setLoading(true);
    setError(null);

    try {
      const data = await listProjects();
      setItems(data);
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return items;

    return items.filter((project) => {
      return (
        project.name.toLowerCase().includes(query) ||
        (project.description ?? "").toLowerCase().includes(query) ||
        project.id.toLowerCase().includes(query)
      );
    });
  }, [items, search]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanDescription = description.trim();

    if (!cleanName) return;

    setCreating(true);
    setError(null);
    setSuccess(null);

    try {
      await createProject({
        name: cleanName,
        description: cleanDescription || undefined,
      });

      setName("");
      setDescription("");
      setShowForm(false);

      await loadProjects();
      setSuccess("Your new project is ready.");
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "Unable to create project."
      );
    } finally {
      setCreating(false);
    }
  }

  async function copyProjectId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
    } catch {
      setError("Could not copy the project ID. Please copy it manually.");
    }
  }

  const scrollToProjects = () => {
    document.getElementById("project-list")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-10">

      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative isolate overflow-hidden rounded-[28px] border border-blue-100 bg-white shadow-sm"
      >
        <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="absolute -bottom-36 right-1/3 -z-10 h-72 w-72 rounded-full bg-teal-100/60 blur-3xl" />

        <div className="grid gap-8 px-6 py-8 sm:px-9 sm:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-11">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <Sparkles size={14} />
              Your Voice AI Workspace
            </div>

            <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[42px]">
              Build something
              <span className="block text-blue-600">
                that can speak.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Every great voice AI application starts with a project.
              Organize your speech workflows, connect API keys and build
              your next voice experience with BoliBridge AI.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(true);
                  setError(null);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                <Plus size={18} />
                Create a project
              </button>

              <button
                type="button"
                onClick={scrollToProjects}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50"
              >
                Explore projects
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-teal-600" />
                Project-based API access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers3 size={15} className="text-blue-600" />
                Organized workspace
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-[390px]">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative rounded-[26px] border border-blue-100 bg-white p-5 shadow-xl shadow-blue-900/5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Voice AI workflow
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    Your application stack
                  </p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <AudioLines size={20} />
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Mic2 size={20} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">
                      Speech-to-Text
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Audio to text · Whisper
                    </p>
                  </div>
                  <CheckCircle2 size={17} className="text-teal-600" />
                </div>

                <div className="ml-8 h-5 border-l-2 border-dashed border-blue-200" />

                <div className="flex items-center gap-3 rounded-2xl border border-teal-100 bg-teal-50/60 p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Volume2 size={20} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">
                      Text-to-Speech
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Text to audio · MMS-Arabic
                    </p>
                  </div>
                  <CheckCircle2 size={17} className="text-teal-600" />
                </div>

                <div className="ml-8 h-5 border-l-2 border-dashed border-blue-200" />

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white">
                    <Code2 size={19} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">
                      Your application
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Connect through API keys
                    </p>
                  </div>
                  <ArrowUpRight size={17} className="text-slate-400" />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-[10px] font-semibold text-slate-400">
                  BOLIBRIDGE AI
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-teal-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                  Workflow overview
                </span>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 7, 0], rotate: [0, 2, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -right-3 top-16 hidden rounded-xl border border-blue-100 bg-white p-3 shadow-lg sm:block"
            >
              <AudioLines size={21} className="text-blue-600" />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* ALERTS */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p className="flex-1">{error}</p>
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800"
          >
            <CheckCircle2 size={18} />
            <p className="flex-1">{success}</p>
            <button
              type="button"
              onClick={() => setSuccess(null)}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CREATE PROJECT MODAL */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowForm(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="my-auto w-full max-w-lg overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 bg-blue-50/70 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <FolderKanban size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Create a project
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Set up your new voice AI workspace.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
                  aria-label="Close form"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={onSubmit} className="space-y-5 p-6">
                <div>
                  <label
                    htmlFor="project-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Project name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="project-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    required
                    autoFocus
                    placeholder="e.g. Arabic Customer Support Bot"
                    className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-description"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Project description
                    <span className="ml-2 font-normal text-slate-400">
                      Optional
                    </span>
                  </label>
                  <textarea
                    id="project-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={500}
                    rows={4}
                    placeholder="What are you building with voice AI?"
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                  <p className="mt-1 text-right text-[11px] text-slate-400">
                    {description.length}/500
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                  <div className="flex gap-2.5">
                    <Sparkles size={17} className="mt-0.5 text-blue-600" />
                    <p className="text-xs leading-5 text-slate-600">
                      After creating the project, you can manage its API
                      keys from the API Keys section.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating || !name.trim()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creating ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus size={17} />
                        Create project
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STATS */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FolderKanban size={21} />
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
              WORKSPACE
            </span>
          </div>
          <p className="mt-4 text-sm font-medium text-slate-500">
            Total projects
          </p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            {loading ? "—" : items.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Your created workspaces
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <Mic2 size={21} />
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold text-teal-700">
              STT
            </span>
          </div>
          <p className="mt-4 text-sm font-medium text-slate-500">
            Speech recognition
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            Whisper
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Audio to text workflow
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:col-span-2 lg:col-span-1"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Volume2 size={21} />
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">
              TTS
            </span>
          </div>
          <p className="mt-4 text-sm font-medium text-slate-500">
            Voice generation
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            MMS-Arabic
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Text to audio · Arabic
          </p>
        </motion.div>
      </motion.section>

      {/* WORKFLOW GUIDE */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              Developer toolkit
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              What can you build?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Understand the voice workflows available in your workspace.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: FileAudio,
              number: "01",
              title: "Speech-to-Text",
              subtitle: "Turn audio into text",
              description:
                "Upload an audio file and use the current Whisper-based STT workflow to generate text.",
              tag: "Whisper",
              color: "blue",
              href: "/dashboard/playground",
            },
            {
              icon: Volume2,
              number: "02",
              title: "Text-to-Speech",
              subtitle: "Turn text into voice",
              description:
                "Enter text or upload a TXT file and generate speech with the currently configured Arabic TTS engine.",
              tag: "MMS-Arabic",
              color: "teal",
              href: "/dashboard/playground",
            },
            {
              icon: KeyRound,
              number: "03",
              title: "API integration",
              subtitle: "Connect your application",
              description:
                "Create a project-specific API key and use the supported endpoints in your application.",
              tag: "API Keys",
              color: "indigo",
              href: "/dashboard/keys",
            },
          ].map((item) => {
            const Icon = item.icon;

            const colors = {
              blue: "bg-blue-50 text-blue-600 border-blue-100",
              teal: "bg-teal-50 text-teal-600 border-teal-100",
              indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
            };

            return (
              <motion.div
                key={item.number}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${colors[item.color as keyof typeof colors]}`}
                  >
                    <Icon size={21} />
                  </div>
                  <span className="text-xs font-extrabold tracking-widest text-slate-300">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-5 font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-blue-600">
                  {item.subtitle}
                </p>
                <p className="mt-3 min-h-[66px] text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10px] font-bold text-slate-600">
                    {item.tag}
                  </span>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 transition group-hover:gap-2"
                  >
                    Open
                    <ArrowRight size={14} />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* LANGUAGE AVAILABILITY NOTE */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
            <Languages size={22} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900">
              Current language availability
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              STT currently supports Arabic, Hindi and English through
              Whisper. TTS currently has Arabic support through MMS-Arabic.
              Hindi and English TTS are coming soon.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Arabic STT", "Hindi STT", "English STT", "Arabic TTS"].map(
                (language) => (
                  <span
                    key={language}
                    className="rounded-lg border border-teal-100 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-teal-700"
                  >
                    <Check size={12} className="mr-1 inline" />
                    {language}
                  </span>
                )
              )}
              {["Hindi TTS", "English TTS"].map((language) => (
                <span
                  key={language}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-500"
                >
                  {language} · Soon
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROJECT LIST */}
      <section
        id="project-list"
        className="scroll-mt-28 space-y-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              Your workspace
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Your projects
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage and explore your created projects.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadProjects()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project name, description or ID..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <p className="text-xs font-medium text-slate-500">
            {loading
              ? "Loading projects..."
              : `${filteredProjects.length} of ${items.length} projects`}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <FolderKanban size={29} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Your first project starts here
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Create a workspace for your voice AI application. You can
              organize your integration and manage project API keys here.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create your first project
            </button>
          </motion.div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
            <Search size={26} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-bold text-slate-900">
              No matching projects
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search term.
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-3 text-sm font-bold text-blue-600"
            >
              Clear search
            </button>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-4 md:grid-cols-2"
          >
            {filteredProjects.map((project) => (
              <motion.article
                key={project.id}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 sm:p-6"
              >
                <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-blue-50 opacity-0 blur-2xl transition group-hover:opacity-100" />

                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <FolderKanban size={22} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-slate-900">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Project workspace
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-teal-100 bg-teal-50 px-2.5 py-1 text-[10px] font-bold text-teal-700">
                    <CheckCircle2 size={12} />
                    Created
                  </span>
                </div>

                <p className="relative mt-5 min-h-[48px] text-sm leading-6 text-slate-500">
                  {project.description || "No project description added yet."}
                </p>

                <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <CalendarDays size={14} />
                    {formatDate(project.created_at)}
                  </span>

                  <button
                    type="button"
                    onClick={() => void copyProjectId(project.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {copiedId === project.id ? (
                      <>
                        <Check size={13} className="text-teal-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        Copy project ID
                      </>
                    )}
                  </button>
                </div>

                <div className="relative mt-3 flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                  <Command size={13} className="shrink-0 text-slate-400" />
                  <span className="min-w-0 break-all font-mono text-[10px] text-slate-500">
                    {project.id}
                  </span>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </section>

      {/* GETTING STARTED */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Workflow size={21} />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900">
                From project to application
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your next steps inside BoliBridge AI.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-0 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Create your project",
              description:
                "Give your voice AI application a name and organize its workspace.",
              icon: FolderKanban,
            },
            {
              number: "02",
              title: "Generate an API key",
              description:
                "Open API Keys, select your project and create an access key.",
              icon: KeyRound,
            },
            {
              number: "03",
              title: "Test your workflow",
              description:
                "Use the Playground to test the currently available STT and TTS workflows.",
              icon: Zap,
            },
          ].map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className={`relative p-5 sm:p-6 ${
                  index !== 2 ? "md:border-r md:border-slate-100" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-widest text-blue-300">
                    STEP {step.number}
                  </span>
                  <Icon size={20} className="text-blue-600" />
                </div>
                <h3 className="mt-5 font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-xs text-slate-500">
            Keep your API keys private. Use them from your application backend.
          </p>
          <a
            href="/dashboard/keys"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            Go to API Keys
            <ArrowRight size={15} />
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CircleHelp size={22} />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
            Help center
          </p>

          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Frequently asked questions
          </h2>

          <p className="mt-3 max-w-sm text-sm leading-7 text-slate-500">
            Quick answers about projects, voice workflows, API keys and
            currently available speech engines.
          </p>

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <AudioLines size={17} className="text-blue-600" />
              Need a starting point?
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Create a project first, then move to API Keys and Playground.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-xl border bg-white transition ${
                  isOpen
                    ? "border-blue-200 shadow-sm"
                    : "border-slate-200 hover:border-blue-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaq(isOpen ? null : index)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5"
                >
                  <span className="text-sm font-semibold leading-6 text-slate-800">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
                      isOpen
                        ? "rotate-180 bg-blue-50 text-blue-600"
                        : "bg-slate-50 text-slate-400"
                    }`}
                  >
                    <ChevronDown size={17} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-slate-100 px-4 py-4 text-sm leading-7 text-slate-500 sm:px-5">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <motion.section
        whileHover={{ y: -2 }}
        className="relative overflow-hidden rounded-2xl bg-blue-600 px-6 py-7 text-white shadow-lg shadow-blue-600/15 sm:px-8"
      >
        <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-100">
              <Sparkles size={15} />
              Ready to build?
            </div>
            <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">
              Your next voice AI project starts here.
            </h2>
            <p className="mt-2 text-sm text-blue-100">
              Create a workspace and start connecting your application.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            <Plus size={17} />
            New project
          </button>
        </div>
      </motion.section>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <ProjectsInner />
  );
}
