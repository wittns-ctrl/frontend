import { motion } from "framer-motion";
import { Layout } from "../components/Layout";
import { PageHeader } from "../components/PageHeader";
import { Reveal } from "../components/Reveal";
import { capabilities } from "../data/capabilities";

export default function FeaturesPage() {
  return (
    <Layout>
      <PageHeader
        badge="System capabilities"
        title="Everything AdaptLearn can do"
        subtitle="Functional requirements from our platform specification—built for students, teachers, and administrators."
      />
      <div className="section-padding pb-24 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {capabilities.map((cap, i) => (
          <Reveal key={cap.title} delay={i * 0.05}>
            <motion.div
              whileHover={{ y: -6 }}
              className="h-full p-6 rounded-2xl glass glass-hover"
            >
              <div className="capability-accent" />
              <h3 className="text-lg font-semibold">{cap.title}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {cap.description}
              </p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </Layout>
  );
}
