
import Link from "next/link";

export default function AuthFooter() {
  return (
    <footer className="mt-auto w-full border-t border-blue-100 bg-white/90">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <Link href="/" className="text-xl font-extrabold tracking-tight text-slate-900">
              BoliBridge <span className="text-blue-600">AI</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">
              One API for Speech Intelligence. Built for India and the Gulf.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">Platform</h3>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500">
              <Link href="/docs" className="hover:text-blue-600">Documentation</Link>
              <Link href="/dashboard/playground" className="hover:text-blue-600">API Playground</Link>
              <Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">Resources</h3>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500">
              <Link href="/status" className="hover:text-blue-600">System Status</Link>
              <Link href="/terms" className="hover:text-blue-600">Terms of Service</Link>
              <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
              <Link href="/llms.txt" className="hover:text-blue-600">LLMs.txt</Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">
            © 2026 BoliBridge AI. All rights reserved.
          </p>
          <p className="text-xs text-slate-400">
            Built for voices without boundaries.
          </p>
        </div>
      </div>
    </footer>
  );
}
