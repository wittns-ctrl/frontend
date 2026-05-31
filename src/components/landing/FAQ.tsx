import { FAQAccordion } from "../FAQAccordion";
import { SectionHeading } from "../SectionHeading";
import { faqItems } from "../../data/faqData";

export function FAQ() {
  return (
    <section id="faq" className="section-anchor py-20 lg:py-32">
      <div className="section-padding max-w-3xl mx-auto">
        <SectionHeading
          badge="FAQ"
          title="Frequently asked questions"
          subtitle="Everything you need to know about AdaptLearn and AI-assisted learning."
        />
        <FAQAccordion items={faqItems} defaultOpen={0} />
      </div>
    </section>
  );
}
