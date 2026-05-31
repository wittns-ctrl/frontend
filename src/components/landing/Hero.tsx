import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { HeroGlow } from "./HeroGlow";

export function Hero() {
  return (
    <section className="relative flex flex-col items-center justify-center pt-28 pb-4 lg:pt-32 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-5%,rgba(124,58,237,0.2),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-5%,rgba(124,58,237,0.18),transparent)]" />

      <div className="section-padding relative z-10 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass purple-blur-badge text-sm text-violet-600 dark:text-violet-300"
        >
          AI-powered education for every learner
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] text-gradient"
        >
          Learn smarter with AI that understands you
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed"
        >
          Personalized lessons, step-by-step homework help, smart notes, and teacher
          insights—built for classrooms and self-study.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link to="/register" className="btn-primary group">
            Get started
            <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <a href="#courses" className="btn-secondary">
            Browse courses
          </a>
        </motion.div>
      </div>

      <HeroGlow />

      <div className="w-full max-w-6xl mx-auto px-4 mt-8">
        <div className="h-px bg-gradient-to-r from-transparent via-zinc-300/80 to-transparent dark:via-white/10" />
      </div>
    </section>
  );
}
