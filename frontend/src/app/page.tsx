import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  AudioWaveform,
  Languages,
  Mic2,
  Radio,
  Activity,
  Code2,
  ShieldCheck,
  Globe2,
  Waves,
  Terminal,
  Headphones,
  MessageSquareText,
  ChartNoAxesColumnIncreasing,
  Play,
  Check,
  ChevronRight,
} from "lucide-react";

const products = [
  {
    number: "01",
    icon: AudioLines,
    name: "Speech to Text",
    short: "STT",
    description:
      "Convert spoken audio into readable text with a developer-friendly speech recognition API.",
    tags: ["Audio transcription", "Language detection", "Timestamp-ready"],
  },
  {
    number: "02",
    icon: Radio,
    name: "Text to Speech",
    short: "TTS",
    description:
      "Turn written content into natural-sounding speech for applications and digital products.",
    tags: ["AI voice generation", "Audio output", "API integration"],
  },
  {
    number: "03",
    icon: Languages,
    name: "Voice Translation",
    short: "STS",
    description:
      "Build multilingual voice experiences by connecting speech recognition, translation and speech generation.",
    tags: ["Speech translation", "Multilingual workflows", "Voice output"],
  },
  {
    number: "04",
    icon: Activity,
    name: "Dialect Intelligence",
    short: "DIALECT AI",
    description:
      "Build towards better understanding of regional speech patterns, accents and language variations.",
    tags: ["Regional speech", "Language intelligence", "Research-driven"],
  },
];

const useCases = [
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Add speech recognition and voice responses to customer support applications.",
  },
  {
    icon: MessageSquareText,
    title: "Conversational Products",
    description:
      "Create voice-enabled experiences for apps, websites and digital services.",
  },
  {
    icon: Globe2,
    title: "Multilingual Experiences",
    description:
      "Build products that can work across languages and different speech workflows.",
  },
  {
    icon: Mic2,
    title: "Voice Applications",
    description:
      "Bring audio input and generated speech into your own software products.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Sign up and access your developer dashboard.",
  },
  {
    number: "02",
    title: "Generate an API key",
    description: "Create and manage your API credentials securely.",
  },
  {
    number: "03",
    title: "Make your first request",
    description: "Connect your application to the available voice APIs.",
  },
];

const faqs = [
  {
    question: "What is BoliBridge AI?",
    answer:
      "BoliBridge AI is a voice AI developer platform being built to provide speech recognition, speech generation and multilingual voice capabilities through APIs.",
  },
  {
    question: "Does BoliBridge provide an API?",
    answer:
      "Yes. The platform includes API-based workflows for supported speech services. Available endpoints and model capabilities are shown in the developer dashboard.",
  },
  {
    question: "Can I use BoliBridge in my own application?",
    answer:
      "Yes. Developers can connect supported services to their own applications using API credentials and the available endpoints.",
  },
  {
    question: "Which languages are supported?",
    answer:
      "Language support depends on the speech model and service currently available. Check the dashboard and API documentation for verified support.",
  },
  {
    question: "Can I test the speech APIs?",
    answer:
      "You can use the developer dashboard and Playground to test the speech services currently enabled for your account.",
  },
];

function Waveform() {
  const bars = [
    18, 27, 38, 24, 48, 62, 34, 22, 43, 70, 88, 52, 31, 60, 95, 72,
    42, 26, 55, 80, 46, 32, 66, 90, 57, 34, 22, 48, 68, 40, 25, 54,
    78, 42, 28, 60, 84, 49, 30, 18,
  ];

  return (
    <div className="bb-waveform" aria-label="Animated audio waveform">
      {bars.map((height, index) => (
        <span
          key={index}
          className="bb-wave-bar"
          style={{
            height: `${height}%`,
            animationDelay: `${index * 35}ms`,
          }}
        />
      ))}
    </div>
  );
}

function FrequencyGraph() {
  return (
    <div className="bb-graph">
      <div className="bb-graph-top">
        <div>
          <span className="bb-mini-label">LIVE AUDIO ANALYSIS</span>
          <h3>Frequency spectrum</h3>
        </div>
        <span className="bb-graph-status">
          <span /> SIGNAL VISUAL
        </span>
      </div>

      <div className="bb-graph-plot">
        <div className="bb-y-labels">
          <span>1.0</span>
          <span>0.75</span>
          <span>0.50</span>
          <span>0.25</span>
          <span>0</span>
        </div>

        <div className="bb-plot-area">
          <div className="bb-grid-lines">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>

          <svg
            viewBox="0 0 700 210"
            preserveAspectRatio="none"
            role="img"
            aria-label="Illustrative audio frequency spectrum"
            className="bb-frequency-svg"
          >
            <defs>
              <linearGradient id="bbGraphFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3488ed" stopOpacity=".27" />
                <stop offset="100%" stopColor="#3488ed" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              className="bb-graph-area"
              d="M0 175 L25 168 L45 180 L65 150 L82 160 L100 110 L118 155 L138 135 L155 165 L174 82 L190 145 L210 125 L228 160 L248 105 L265 145 L284 55 L302 130 L320 150 L340 90 L358 145 L378 115 L398 155 L418 72 L438 145 L458 120 L478 160 L498 95 L518 145 L538 125 L558 158 L578 75 L598 140 L618 120 L638 158 L658 105 L678 145 L700 130 L700 210 L0 210 Z"
            />
            <path
              className="bb-graph-line"
              d="M0 175 L25 168 L45 180 L65 150 L82 160 L100 110 L118 155 L138 135 L155 165 L174 82 L190 145 L210 125 L228 160 L248 105 L265 145 L284 55 L302 130 L320 150 L340 90 L358 145 L378 115 L398 155 L418 72 L438 145 L458 120 L478 160 L498 95 L518 145 L538 125 L558 158 L578 75 L598 140 L618 120 L638 158 L658 105 L678 145 L700 130"
            />
          </svg>
        </div>
      </div>

      <div className="bb-x-labels">
        <span>0 Hz</span>
        <span>500 Hz</span>
        <span>1 kHz</span>
        <span>2 kHz</span>
        <span>4 kHz</span>
        <span>8 kHz</span>
      </div>

      <p className="bb-graph-note">
        Illustrative frequency visualization — not a live measurement.
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="bb-home">
      <header className="bb-navbar">
        <div className="bb-nav-inner">
          <Link href="/" className="bb-brand">
            <span className="bb-brand-symbol">
              <AudioWaveform size={23} />
            </span>
            <span>
              BoliBridge<span className="bb-brand-ai"> AI</span>
              <small>VOICE DEVELOPER PLATFORM</small>
            </span>
          </Link>

          <nav className="bb-nav-links">
            <a href="#products">Products</a>
            <a href="#use-cases">Use Cases</a>
            <a href="#developers">Developers</a>
            <a href="#how-it-works">How it works</a>
            <a href="#faq">FAQs</a>
          </nav>

          <div className="bb-nav-actions">
            <Link href="/login" className="bb-login">
              Login
            </Link>
            <Link href="/register" className="bb-nav-cta">
              Get started <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <section className="bb-hero">
        <div className="bb-hero-grid" />

        <div className="bb-hero-inner">
          <div className="bb-hero-copy">
            <div className="bb-eyebrow">
              <span className="bb-eyebrow-dot" />
              VOICE AI INFRASTRUCTURE FOR DEVELOPERS
            </div>

            <h1>
              Give your software
              <span> the power of voice.</span>
            </h1>

            <p className="bb-hero-description">
              Build speech-enabled products with developer-friendly APIs for
              speech recognition, AI voice generation and multilingual audio
              experiences.
            </p>

            <div className="bb-hero-buttons">
              <Link href="/register" className="bb-button-primary">
                Start building <ArrowRight size={17} />
              </Link>
              <Link href="/dashboard/playground" className="bb-button-secondary">
                <Play size={15} /> Explore Playground
              </Link>
            </div>

            <div className="bb-hero-trust">
              <span><Check size={15} /> API-first architecture</span>
              <span><Check size={15} /> Developer dashboard</span>
              <span><Check size={15} /> Speech workflows</span>
            </div>
          </div>

          <div className="bb-hero-visual">
            <div className="bb-visual-top">
              <span><span className="bb-live-dot" /> AUDIO SIGNAL</span>
              <span>VOICE / 001</span>
            </div>

            <div className="bb-visual-center">
              <div className="bb-signal-orbit bb-orbit-one" />
              <div className="bb-signal-orbit bb-orbit-two" />
              <div className="bb-signal-core">
                <AudioWaveform size={48} strokeWidth={1.5} />
              </div>
              <div className="bb-signal-ray bb-ray-one" />
              <div className="bb-signal-ray bb-ray-two" />
              <div className="bb-signal-ray bb-ray-three" />
            </div>

            <div className="bb-visual-caption">
              <div>
                <span className="bb-mini-label">VOICE SIGNAL</span>
                <strong>From audio to intelligence.</strong>
              </div>
              <span className="bb-signal-frequency">Hz / kHz</span>
            </div>

            <Waveform />

            <div className="bb-visual-bottom">
              <span>INPUT AUDIO</span>
              <span className="bb-visual-dash" />
              <span>AI PROCESSING</span>
              <span className="bb-visual-dash" />
              <span>OUTPUT</span>
            </div>
          </div>
        </div>

        <div className="bb-hero-bottom">
          <span>ONE PLATFORM</span>
          <span className="bb-bottom-line" />
          <span>MULTIPLE VOICE WORKFLOWS</span>
          <span className="bb-bottom-line" />
          <span>BUILT FOR DEVELOPERS</span>
        </div>
      </section>

      <section className="bb-intro-section">
        <div className="bb-section-heading">
          <span className="bb-section-label">THE PLATFORM</span>
          <h2>
            Voice technology.
            <span> One developer platform.</span>
          </h2>
          <p>
            The building blocks for adding voice to your products — from
            understanding spoken words to generating audio.
          </p>
        </div>

        <div className="bb-product-grid" id="products">
          {products.map((product) => {
            const Icon = product.icon;
            return (
              <article className="bb-product-card" key={product.number}>
                <div className="bb-product-card-top">
                  <span className="bb-product-icon"><Icon size={23} /></span>
                  <span className="bb-product-number">{product.number}</span>
                </div>
                <span className="bb-product-short">{product.short}</span>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="bb-product-tags">
                  {product.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <a href="#developers" className="bb-card-link">
                  Explore workflow <ArrowRight size={15} />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bb-frequency-section">
        <div className="bb-frequency-copy">
          <span className="bb-section-label">UNDERSTANDING AUDIO</span>
          <h2>
            Every voice has
            <span> a signal.</span>
          </h2>
          <p>
            Audio is more than sound. Frequency, amplitude and timing help
            describe the structure of a voice signal. Explore an illustrative
            frequency visualization.
          </p>
          <div className="bb-frequency-points">
            <div><Waves size={19} /><span><strong>Frequency</strong><small>Measured in Hz and kHz</small></span></div>
            <div><Activity size={19} /><span><strong>Amplitude</strong><small>Signal strength over time</small></span></div>
            <div><ChartNoAxesColumnIncreasing size={19} /><span><strong>Waveform</strong><small>Visual representation of audio</small></span></div>
          </div>
        </div>
        <FrequencyGraph />
      </section>

      <section className="bb-workflow-section">
        <div className="bb-section-heading">
          <span className="bb-section-label">HOW VOICE FLOWS</span>
          <h2>
            From speech input
            <span> to useful output.</span>
          </h2>
          <p>
            Connect individual speech capabilities into workflows that fit
            your application.
          </p>
        </div>

        <div className="bb-workflow">
          <div className="bb-workflow-node">
            <span className="bb-workflow-icon"><Mic2 size={24} /></span>
            <span className="bb-workflow-kicker">STEP 01</span>
            <strong>Audio input</strong>
            <small>Voice recording or audio file</small>
          </div>
          <div className="bb-workflow-connector"><ArrowRight size={21} /></div>
          <div className="bb-workflow-node bb-workflow-active">
            <span className="bb-workflow-icon"><AudioLines size={24} /></span>
            <span className="bb-workflow-kicker">STEP 02</span>
            <strong>Speech AI</strong>
            <small>Recognition and processing</small>
          </div>
          <div className="bb-workflow-connector"><ArrowRight size={21} /></div>
          <div className="bb-workflow-node">
            <span className="bb-workflow-icon"><Code2 size={24} /></span>
            <span className="bb-workflow-kicker">STEP 03</span>
            <strong>Application</strong>
            <small>Use the result in your product</small>
          </div>
        </div>
      </section>

      <section className="bb-usecase-section" id="use-cases">
        <div className="bb-section-heading">
          <span className="bb-section-label">WHAT YOU CAN BUILD</span>
          <h2>
            Voice can power
            <span> more than conversations.</span>
          </h2>
          <p>
            Add speech capabilities to the digital experiences your users
            already rely on.
          </p>
        </div>

        <div className="bb-usecase-grid">
          {useCases.map((item) => {
            const Icon = item.icon;
            return (
              <article className="bb-usecase-card" key={item.title}>
                <span className="bb-usecase-icon"><Icon size={23} /></span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <a href="#developers"><ArrowRight size={16} /></a>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bb-developer-section" id="developers">
        <div className="bb-developer-copy">
          <span className="bb-section-label">MADE FOR DEVELOPERS</span>
          <h2>
            One API connection.
            <span> Your application.</span>
          </h2>
          <p>
            Build with a straightforward developer workflow. Create an
            account, generate an API key and connect the supported speech
            endpoints to your application.
          </p>
          <div className="bb-developer-benefits">
            <span><Check size={16} /> API key management</span>
            <span><Check size={16} /> Developer Playground</span>
            <span><Check size={16} /> Project-based workspace</span>
          </div>
          <Link href="/register" className="bb-button-primary">
            Get your API access <ArrowRight size={17} />
          </Link>
        </div>

        <div className="bb-code-window">
          <div className="bb-code-top">
            <div className="bb-code-dots"><i /><i /><i /></div>
            <span><Terminal size={14} /> API REQUEST</span>
            <span className="bb-code-language">PYTHON</span>
          </div>
          <div className="bb-code-content">
            <div className="bb-code-line"><span className="bb-code-muted">01</span><span><b>import</b> requests</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">02</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">03</span><span>response = requests.post(</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">04</span><span className="bb-code-indent">"YOUR_API_ENDPOINT",</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">05</span><span className="bb-code-indent">headers=&#123;</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">06</span><span className="bb-code-indent">"Authorization": "Bearer YOUR_API_KEY"</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">07</span><span className="bb-code-indent">&#125;,</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">08</span><span>)</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">09</span></div>
            <div className="bb-code-line"><span className="bb-code-muted">10</span><span><b>print</b>(response.status_code)</span></div>
          </div>
          <div className="bb-code-footer">
            <span><span className="bb-code-green-dot" /> EXAMPLE REQUEST STRUCTURE</span>
            <span>Replace with your endpoint</span>
          </div>
        </div>
      </section>

      <section className="bb-steps-section" id="how-it-works">
        <div className="bb-section-heading">
          <span className="bb-section-label">GET STARTED</span>
          <h2>
            From idea
            <span> to integration.</span>
          </h2>
          <p>Start with the developer tools and build at your own pace.</p>
        </div>

        <div className="bb-steps-grid">
          {steps.map((step) => (
            <article className="bb-step" key={step.number}>
              <span className="bb-step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bb-security-section">
        <div className="bb-security-icon"><ShieldCheck size={28} /></div>
        <div>
          <span className="bb-section-label">DEVELOPER CONTROL</span>
          <h2>Keep your integrations organised.</h2>
          <p>
            Manage projects, API keys and available speech workflows from
            your BoliBridge developer dashboard.
          </p>
        </div>
        <Link href="/dashboard" className="bb-text-link">
          Open dashboard <ArrowRight size={16} />
        </Link>
      </section>

      <section className="bb-faq-section" id="faq">
        <div className="bb-section-heading">
          <span className="bb-section-label">COMMON QUESTIONS</span>
          <h2>
            Things worth
            <span> knowing.</span>
          </h2>
        </div>

        <div className="bb-faq-list">
          {faqs.map((faq, index) => (
            <details className="bb-faq-item" key={faq.question}>
              <summary>
                <span className="bb-faq-index">0{index + 1}</span>
                <strong>{faq.question}</strong>
                <ChevronRight size={19} />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bb-final-cta">
        <div className="bb-final-visual"><AudioWaveform size={35} /></div>
        <span className="bb-section-label">YOUR NEXT BUILD STARTS HERE</span>
        <h2>
          Make your product
          <span> speak.</span>
        </h2>
        <p>
          Start exploring voice AI development with BoliBridge.
        </p>
        <div className="bb-hero-buttons">
          <Link href="/register" className="bb-button-primary">
            Create your account <ArrowRight size={17} />
          </Link>
          <Link href="/login" className="bb-button-secondary">
            Sign in
          </Link>
        </div>
      </section>

      <footer className="bb-footer">
        <div className="bb-footer-main">
          <Link href="/" className="bb-brand">
            <span className="bb-brand-symbol"><AudioWaveform size={22} /></span>
            <span>
              BoliBridge<span className="bb-brand-ai"> AI</span>
              <small>VOICE DEVELOPER PLATFORM</small>
            </span>
          </Link>
          <p>
            Speech technology building blocks for developers creating
            voice-enabled products.
          </p>
          <div className="bb-footer-links">
            <a href="#products">Products</a>
            <a href="#use-cases">Use cases</a>
            <a href="#developers">Developers</a>
            <a href="#faq">FAQs</a>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </div>
        </div>
        <div className="bb-footer-bottom">
          <span>© 2026 BoliBridge AI</span>
          <span>Built for voice-enabled software.</span>
        </div>
      </footer>
    </main>
  );
}


