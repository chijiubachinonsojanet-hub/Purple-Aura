/**
 * HOW PURPLE AURA WORKS
 *
 * Principles and process stages, shared by the Home page and (later) About.
 * Stage names and descriptions are from the Purple Aura rate card.
 * Principle descriptions are DRAFT copy for review.
 */

export interface Principle {
  title: string;
  description: string;
}

export interface ProcessStage {
  title: string;
  description: string;
}

export const principles: Principle[] = [
  {
    title: "Business-focused solutions",
    description:
      "Every project starts with the business problem and the outcome you need, not with the technology.",
  },
  {
    title: "Practical technology",
    description:
      "Proven tools chosen to fit your needs, your budget and the people who will use them every day.",
  },
  {
    title: "Thoughtful development",
    description:
      "Careful planning and clean, well-structured builds that are easy to understand and maintain.",
  },
  {
    title: "Functional and scalable systems",
    description:
      "Solutions that work reliably today and are structured to grow with your business.",
  },
  {
    title: "Attention to technical quality",
    description:
      "Performance, security, accessibility and SEO are considered from the start, not added at the end.",
  },
];

export const processStages: ProcessStage[] = [
  {
    title: "Discovery",
    description: "We understand your business, objectives and requirements.",
  },
  {
    title: "Planning",
    description: "We define the project scope, features and technical approach.",
  },
  {
    title: "Development",
    description: "We design and build the agreed digital solution.",
  },
  {
    title: "Testing",
    description: "We assess functionality, responsiveness and performance.",
  },
  {
    title: "Deployment",
    description: "We launch the completed project.",
  },
  {
    title: "Support",
    description: "We provide the agreed post-launch support and maintenance.",
  },
];
