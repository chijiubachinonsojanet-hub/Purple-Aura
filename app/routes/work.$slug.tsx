import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import type { Route } from "./+types/work.$slug";
import { categoryByKey, getAdjacentProjects, getProjectBySlug, getProjectImages } from "~/content/projects";
import { pageMeta } from "~/lib/seo";
import { CtaBand } from "~/components/cta/CtaBand";
import { NotFoundMessage } from "~/components/layout/StatusMessage";
import {
  CheckList,
  DeliverablesList,
  ProjectBlock,
  ProjectFacts,
  ProjectPager,
} from "~/components/portfolio/CaseStudy";
import { ExpandableScreenshot } from "~/components/portfolio/ExpandableScreenshot";
import { ProjectGallery } from "~/components/portfolio/ProjectGallery";
import { ScreenshotLightbox } from "~/components/portfolio/ScreenshotLightbox";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { Reveal } from "~/components/ui/Reveal";

export const meta: Route.MetaFunction = ({ params }) => {
  const project = getProjectBySlug(params.slug);
  if (!project) return [{ title: "Project not found | Purple Aura" }, { name: "robots", content: "noindex" }];
  return pageMeta({
    title: `${project.title}: ${categoryByKey[project.category].name}`,
    description: project.summary,
    path: `/work/${project.slug}`,
    image: project.cover.src,
    type: "article",
  });
};

/**
 * PROJECT PAGE — structure
 *  1. Back link, category, title, summary, live website (if any)
 *  2. Cover screenshot (expandable)
 *  3. Overview · Objectives · Services delivered · Work completed + facts
 *  4. Screenshot gallery (expandable)
 *  5. Previous / next project
 *  6. CTA band
 */
export default function ProjectPage({ params }: Route.ComponentProps) {
  const project = getProjectBySlug(params.slug);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  if (!project) return <NotFoundMessage />;
  const { previous, next } = getAdjacentProjects(project.slug);
  const images = getProjectImages(project);
  const category = categoryByKey[project.category];

  return (
    <article>
      <header className="border-b border-line bg-ivory-100 pt-12 pb-16 md:pt-16 md:pb-24">
        <Container>
          <Link
            to={`/work?category=${project.category}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 hover:text-aura-700"
          >
            <ArrowLeft aria-hidden className="size-4" /> {category.label}
          </Link>
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="animate-fade-in lg:col-span-9">
              <Eyebrow>{category.name}</Eyebrow>
              <h1 className="mt-6 text-display-1">{project.title}</h1>
              <p className="mt-7 max-w-2xl text-lead text-ink-500">{project.summary}</p>
            </div>
            {project.liveUrl && (
              <div className="lg:col-span-3 lg:flex lg:justify-end">
                <Button href={project.liveUrl} size="lg" arrow>
                  View Project
                </Button>
              </div>
            )}
          </div>
          <ExpandableScreenshot
            image={project.cover}
            onExpand={() => setLightbox(0)}
            priority
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="mt-14 [&_figure]:shadow-lift"
          />
        </Container>
      </header>

      <Container className="grid gap-16 py-20 md:py-28 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-16 lg:col-span-8 lg:space-y-20">
          {project.overview && (
            <ProjectBlock title="Project overview">
              <p className="text-lg leading-relaxed text-ink-700">{project.overview}</p>
            </ProjectBlock>
          )}
          {project.objectives?.length ? (
            <ProjectBlock title="Project objectives">
              <CheckList items={project.objectives} />
            </ProjectBlock>
          ) : null}
          <ProjectBlock title="Services delivered">
            <DeliverablesList items={project.deliverables} />
          </ProjectBlock>
          {project.workCompleted?.length ? (
            <ProjectBlock title="Work completed">
              <CheckList items={project.workCompleted} />
            </ProjectBlock>
          ) : null}
        </div>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <ProjectFacts project={project} />
          </div>
        </div>
      </Container>

      {images.length > 1 && (
        <section aria-labelledby="screenshots-title" className="border-t border-line bg-white py-20 md:py-28">
          <Container>
            <Reveal className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <Eyebrow>Screenshots</Eyebrow>
                <h2 id="screenshots-title" className="mt-5 text-display-3">Inside the project</h2>
              </div>
              <p className="text-sm text-ink-500">Select a screenshot to view it at full size.</p>
            </Reveal>
            <ProjectGallery images={images.slice(1)} onOpen={(i) => setLightbox(i + 1)} />
          </Container>
        </section>
      )}

      <Container className="py-16">
        <ProjectPager previous={previous} next={next} />
      </Container>
      <CtaBand
        eyebrow="Start a project"
        title="Planning something similar?"
        body="Tell us about your business and what you need. We’ll recommend a practical way forward."
      />

      <ScreenshotLightbox
        images={images}
        index={lightbox}
        onIndexChange={setLightbox}
        onClose={closeLightbox}
        title={project.title}
      />
    </article>
  );
}
