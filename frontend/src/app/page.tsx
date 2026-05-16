"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Shield, Globe, Star, Check, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";

const FEATURES = [
  { icon: Sparkles, title: "AI-Powered Summaries", desc: "Generate intelligent summaries of any note in seconds with our advanced AI engine." },
  { icon: Zap, title: "Action Item Extraction", desc: "Automatically detect and extract actionable tasks from your meeting notes and documents." },
  { icon: Shield, title: "Smart Organization", desc: "Tags, filters, and AI-powered search that finds exactly what you need instantly." },
  { icon: Globe, title: "Public Sharing", desc: "Share notes publicly with a beautiful read-only page. One click, instant share link." },
];

const TESTIMONIALS = [
  { name: "Sarah Chen", role: "Engineering Lead @ Stripe", text: "Peblo AI has completely changed how I take meeting notes. The action item extraction alone saves me 2 hours a week.", avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah" },
  { name: "Marcus Williams", role: "Product Designer @ Linear", text: "The cleanest notes app I've ever used. The AI features feel magical — not gimmicky. This is the future of note-taking.", avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Marcus" },
  { name: "Priya Patel", role: "Founder @ Momentum", text: "I switched from Notion because Peblo's AI actually understands context. The productivity dashboard keeps me accountable.", avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Priya" },
];

const PRICING = [
  { name: "Free", price: "$0", period: "forever", features: ["50 notes", "5 AI requests/mo", "Basic search", "Public sharing"], cta: "Get Started", popular: false },
  { name: "Pro", price: "$12", period: "per month", features: ["Unlimited notes", "500 AI requests/mo", "Advanced analytics", "Priority support", "Custom domains", "API access"], cta: "Start Free Trial", popular: true },
  { name: "Team", price: "$49", period: "per month", features: ["Everything in Pro", "Up to 10 users", "Collaborative editing", "Admin dashboard", "SSO / SAML", "SLA guarantee"], cta: "Contact Sales", popular: false },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) router.replace("/dashboard");
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 h-16 bg-background/80 backdrop-blur-xl border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-xl gradient-primary">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold gradient-text">Peblo AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
          <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
          <Link href="/signup"><Button size="sm" className="gradient-primary text-white">Get started</Button></Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center min-h-screen pt-16 px-6 text-center overflow-hidden">
        {/* Animated BG */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-violet-500/10 to-transparent rounded-full" />
        </div>
        {/* Grid overlay */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs text-violet-600 dark:text-violet-400 mb-6 font-medium">
            <Sparkles className="w-3.5 h-3.5" /> AI-Powered Notes for Modern Teams
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-6">
            Think Faster,{" "}
            <span className="gradient-text">Write Smarter</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            The AI-powered workspace that transforms your raw thoughts into structured insights. Summaries, action items, and smart search — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
            <Link href="/signup">
              <Button size="lg" className="gradient-primary text-white shadow-glow hover:shadow-glow-lg h-12 px-8 text-base">
                Start for free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                View demo <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Mock UI preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative mx-auto max-w-3xl rounded-2xl border border-border/60 bg-card shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="text-xs text-muted-foreground font-mono">peblo.ai/notes</div>
              </div>
            </div>
            <div className="p-6 text-left">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-muted-foreground">AI Summary generated</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Q4 Product Strategy & Roadmap</h3>
              <p className="text-sm text-muted-foreground mb-4">Q4 strategy focuses on three core pillars: AI-powered features, enterprise readiness, and mobile experience with clear monthly milestones targeting 40% DAU growth...</p>
              <div className="space-y-2">
                {["Launch AI writing assistant by October", "Implement SSO & SAML integration", "Begin React Native app development"].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-4 h-4 rounded border-2 border-primary/60 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-primary" />
                    </div>
                    <span className="text-muted-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything you need to think clearly</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Powerful AI tools wrapped in a minimal, distraction-free interface designed for deep work.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-border/60 bg-card p-6 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 group">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:shadow-glow transition-shadow">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold mb-2 text-sm">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid */}
      <section className="py-16 px-6 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="md:col-span-2 rounded-2xl border border-border/60 bg-card p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-violet-500/10 rounded-full blur-2xl" />
              <div className="relative">
                <div className="inline-flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400 font-medium mb-3 bg-violet-500/10 rounded-full px-3 py-1">
                  <Sparkles className="w-3 h-3" /> AI Assistant
                </div>
                <h3 className="text-xl font-bold mb-2">Chat with your notes</h3>
                <p className="text-sm text-muted-foreground mb-6">Ask questions, get summaries, extract insights — your AI assistant understands your entire knowledge base.</p>
                <div className="space-y-2">
                  {["What were the key decisions from last week?", "Summarize my Q4 strategy", "Find notes about React performance"].map((q) => (
                    <div key={q} className="flex items-center gap-2 text-xs bg-muted/60 rounded-lg px-3 py-2">
                      <Sparkles className="w-3 h-3 text-violet-500 shrink-0" />
                      <span className="text-muted-foreground">{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
              className="rounded-2xl border border-border/60 bg-card p-6 flex flex-col">
              <div className="text-xs font-semibold text-muted-foreground mb-4">Weekly Activity</div>
              <div className="flex-1 flex items-end gap-1.5">
                {[40, 70, 45, 90, 60, 80, 55].map((h, i) => (
                  <motion.div key={i} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                    style={{ height: `${h}%` }} className="flex-1 gradient-primary rounded-t-md origin-bottom opacity-80" />
                ))}
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
                {["M","T","W","T","F","S","S"].map((d,i) => <span key={i}>{d}</span>)}
              </div>
              <div className="mt-4 text-2xl font-bold">78%</div>
              <div className="text-xs text-muted-foreground">Productivity score</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Loved by makers & builders</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, text, avatar }, i) => (
              <motion.div key={name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-border/60 bg-card p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">&ldquo;{text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <img src={avatar} alt={name} className="w-8 h-8 rounded-full bg-muted" />
                  <div>
                    <p className="text-xs font-semibold">{name}</p>
                    <p className="text-[11px] text-muted-foreground">{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-muted-foreground">Start free. Upgrade when you need more power.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {PRICING.map(({ name, price, period, features, cta, popular }, i) => (
              <motion.div key={name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`rounded-2xl border p-6 relative ${popular ? "border-primary/60 bg-primary/5 shadow-glow" : "border-border/60 bg-card"}`}>
                {popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-semibold px-3 py-1 rounded-full">Most Popular</div>}
                <div className="mb-4">
                  <p className="text-sm font-semibold mb-1">{name}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">{price}</span>
                    <span className="text-xs text-muted-foreground">/{period}</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <Button className={`w-full text-sm ${popular ? "gradient-primary text-white" : ""}`} variant={popular ? "default" : "outline"}>
                    {cta}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to think smarter?</h2>
            <p className="text-muted-foreground mb-8 text-lg">Join thousands of makers who use Peblo AI to capture, organize, and act on their best ideas.</p>
            <Link href="/signup">
              <Button size="lg" className="gradient-primary text-white shadow-glow h-12 px-10 text-base">
                Start for free — no credit card <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-bold gradient-text">Peblo AI</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2024 Peblo AI. All rights reserved.</p>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
