import { motion } from "framer-motion";
import { Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";

export function ContactSection() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="section-anchor py-20 lg:py-32">
      <div className="section-padding">
        <SectionHeading
          badge="Contact"
          title="We're here to help"
          subtitle="Questions about AdaptLearn, partnerships, or school onboarding—reach out to our team."
        />

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          <Reveal>
            <div className="space-y-6">
              <div className="flex gap-4 p-5 rounded-xl glass">
                <Mail className="h-6 w-6 text-violet-500 shrink-0" />
                <div>
                  <h3 className="font-semibold">Email</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    support@adaptlearn.ai
                  </p>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-xl glass">
                <MessageCircle className="h-6 w-6 text-violet-500 shrink-0" />
                <div>
                  <h3 className="font-semibold">Response time</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    We typically respond within 1–2 business days.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-xl glass">
                <MapPin className="h-6 w-6 text-violet-500 shrink-0" />
                <div>
                  <h3 className="font-semibold">Built for</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    Schools, universities, and self-learners globally.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-2xl glass text-center h-full flex flex-col justify-center"
              >
                <p className="text-lg font-semibold text-violet-600 dark:text-violet-300">
                  Thank you for reaching out!
                </p>
                <p className="mt-2 text-zinc-600 dark:text-zinc-400 text-sm">
                  We&apos;ll get back to you soon.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="p-8 rounded-2xl glass space-y-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium mb-1.5">
                    Full name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50 text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium mb-1.5">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50 text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="contact-role" className="block text-sm font-medium mb-1.5">
                    I am a
                  </label>
                  <select
                    id="contact-role"
                    name="role"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50 text-zinc-900 dark:text-white"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Administrator</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50 text-zinc-900 dark:text-white resize-none"
                  />
                </div>
                <button type="submit" className="w-full btn-accent !py-3.5">
                  <Send className="h-4 w-4" />
                  Send message
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
