/**
 * HOW PURPLE AURA WORKS
 *
 * Principles and process stages, shared by the Home page and (later) About.
 * Stage and principle names are from the Purple Aura brief; the one-line
 * descriptions are DRAFT copy for review.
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
    description: "Understanding your business, your goals, your users and the problem to be solved.",
  },
  {
    title: "Planning",
    description: "Agreeing scope, features, technology and timelines in a clear, documented plan.",
  },
  {
    title: "Development",
    description: "Building the solution in structured stages, with regular progress updates.",
  },
  {
    title: "Testing",
    description: "Checking functionality, performance, responsiveness and accessibility before launch.",
  },
  {
    title: "Deployment",
    description: "Launching the solution and confirming everything is configured and working as intended.",
  },
  {
    title: "Support",
    description: "Helping after launch with questions, fixes and improvements as your needs evolve.",
  },
];
