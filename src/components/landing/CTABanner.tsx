import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "../Reveal";

export function CTABanner() {
  return (
    <section className="py-20 lg:py-32">
      <div className="section-padding">
        <Reveal>
          <motion.div
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 12 }}
            viewport={{ once: true }}
            className="purple-glass relative overflow-hidden rounded-3xl p-10 sm:p-16 text-center text-white"
          >
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Ready to learn smarter?
              </h2>
              <p className="mt-4 text-violet-100/90 text-lg">
                Join students and teachers using ethical AI to improve understanding,
                engagement, and equity in education.
              </p>
              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-violet-900 font-semibold hover:bg-violet-50 transition-all hover:scale-[1.01] shadow-md"
              >
                Create free account
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
