import { CodedDiagram } from "@/components/ssk-ai/diagrams";
import { RichText } from "@/components/ssk-ai/rich-text";
import type { ProjectConcept, SskAiIssue } from "@/lib/ssk-ai/types";

function Project({ project }: { project: ProjectConcept }) {
  const facts = [
    ["Problem", project.problem],
    ["From this issue", project.fromThisIssue],
    ["How it works", project.howItWorks],
    ["Who", project.who],
    ["Why useful", project.whyUseful],
    ["First deliverable", project.firstDeliverable],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <article className="hub-project" id={project.slug} aria-labelledby={`${project.slug}-name`}>
      <p className="hub-kicker">
        {project.featured ? "Featured project, " : null}
        {project.difficulty}
      </p>
      <h3 id={`${project.slug}-name`}>{project.name}</h3>
      <p>{project.summary}</p>
      <dl className="hub-facts">
        {facts.map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function WhatWeCanBuild({ issue }: { issue: SskAiIssue }) {
  const projects = issue.projects ?? [];
  const featured = projects.find((project) => project.featured);
  const rest = projects.filter((project) => !project.featured);
  const count = ["One", "Two", "Three", "Four", "Five"][projects.length - 1] ?? String(projects.length);

  return (
    <section className="hub-part" aria-labelledby="ssk-build-title">
      <p className="hub-kicker">What Can We Build?</p>
      <h2 id="ssk-build-title">
        {count} project {projects.length === 1 ? "concept" : "concepts"} from this issue
      </h2>
      {issue.projectsIntro ? <RichText text={`*${issue.projectsIntro}*`} /> : null}

      {featured ? <Project project={featured} /> : null}
      {featured && issue.featuredProject ? (
        <>
          <CodedDiagram id={issue.featuredProject.diagram ?? "tiered-ops"} caption={issue.featuredProject.caption} />
          <ol className="hub-stages">
            {issue.featuredProject.stages.map((stage) => (
              <li key={stage.id}>
                <strong>{stage.label}</strong> {stage.body}
              </li>
            ))}
          </ol>
        </>
      ) : null}

      {rest.map((project) => (
        <Project key={project.slug} project={project} />
      ))}
    </section>
  );
}
