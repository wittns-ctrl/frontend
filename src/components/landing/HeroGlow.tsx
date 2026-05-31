import { motion } from "framer-motion";
import { CourseMarquee } from "./CourseMarquee";

export function HeroGlow() {
  return (
    <motion.div
      id="courses"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full mt-12 lg:mt-16 section-anchor"
    >
      <CourseMarquee />
    </motion.div>
  );
}
