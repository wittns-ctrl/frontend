import { motion } from "framer-motion";
import {
  Accessibility,
  BookMarked,
  Brain,
  ChartLine,
  HelpCircle,
  Layers,
} from "lucide-react";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";

const gridFeatures = [
  {
    icon: HelpCircle,
    title: "Homework help",
    text: "Guided hints and clear solution steps—not just final answers.",
  },
  {
    icon: Layers,
    title: "Learning modes",
    text: "Switch between exam prep, exploration, and revision anytime.",
  },
  {
    icon: ChartLine,
    title: "Progress tracking",
    text: "Track lessons, strengths, weak topics, and learning history.",
  },
  {
    icon: Brain,
    title: "Recommendations",
    text: "Personalized study plans and practice based on performance.",
  },
  {
    icon: BookMarked,
    title: "Curriculum aligned",
    text: "Content organized by grade level and syllabus structure.",
  },
  {
    icon: Accessibility,
    title: "Accessible for all",
    text: "Simple language, multilingual support, and text-to-speech.",
  },
];

const showcaseImages = [
  {
    title: "Student dashboard",
    description: "Track progress and jump back into lessons",
    gradient: "from-violet-600/40 to-purple-900/60",
    img: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80",
  },
  {
    title: "AI explanations",
    description: "Ask anything—get step-by-step breakdowns",
    gradient: "from-indigo-600/40 to-violet-900/60",
    img: "https://images.unsplash.com/photo-1503676260728-1c00da280a02?w=800&q=80",
  },
  {
    title: "Teacher analytics",
    description: "Class trends and struggling student alerts",
    gradient: "from-purple-600/40 to-fuchsia-900/60",
    img: "https://images.unsplash.com/photo-1427504490125-896390b33b93?w=800&q=80",
  },
];

export function FeatureGrid() {
  return (
    <section className="py-20 lg:py-32 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(124,58,237,0.14),transparent)] dark:bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(124,58,237,0.12),transparent)]" />
      <div className="section-padding relative">
        <SectionHeading
          badge="All-in-one platform"
          title="Built for real classrooms and self-study"
          subtitle="From AI tutoring to teacher dashboards—every tool works together on one secure platform."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mb-12">
          {gridFeatures.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-6 rounded-xl glass glass-hover"
              >
                <f.icon className="h-5 w-5 text-violet-600 dark:text-violet-400 mb-3 purple-blur-text" />
                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">{f.title}</h4>
                <p className="text-sm text-zinc-600 dark:text-zinc-500">{f.text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {showcaseImages.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.12}>
              <motion.div
                whileHover={{ y: -8 }}
                className="group rounded-2xl overflow-hidden glass glass-hover"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={card.img}
                    alt={card.title}
                    className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${card.gradient} mix-blend-multiply`}
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-violet-500/25 rounded-2xl purple-blur-ring" />
                </div>
                <div className="p-5">
                  <h4 className="font-semibold text-zinc-900 dark:text-white">{card.title}</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-500 mt-1">{card.description}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
