import { Navbar } from "@/components/navigation/Navbar";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowRight } from "lucide-react";
import { studies, studyParams } from "@/data/caseStudies";
import styles from "./study.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return studyParams();
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = studies.find(item => item.id === slug);
  if (!project) notFound();
  return { title: project.title + " — Sristi Singh", description: project.description };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = studies.findIndex(item => item.id === slug);
  if (index < 0) notFound();
  const project = studies[index];
  const next = studies[(index + 1) % studies.length];
  const previous = studies[(index + studies.length - 1) % studies.length];
  const number = (value: number) => String(value).padStart(2, "0");

  return (
    <>
      <Navbar activeId="work" projectSlug={slug}>
        <nav aria-label="Project navigation" className="project-return">
        <Link href={`/work/${slug}`}><ArrowLeft size={17} aria-hidden/> Back to Work</Link>
        <span aria-label={`Project ${index + 1} of ${studies.length}`}>
          <strong>{number(index + 1)}</strong>/{number(studies.length)}
        </span>
        </nav>
      </Navbar>
    <main className={styles.study}>
      <header>
        <h1>{project.title}</h1>
        <p>{project.category}</p>
      </header>
      <div className={styles.presentation}>
        <video key={slug} controls muted playsInline preload="metadata"
          src={`/projects/${project.video}#t=0.1`} aria-label={project.title + " interface walkthrough"}/>
        <div className={styles.details}>
          <p className={styles.overview}>{project.description}</p>
          <section>
            <h2>Key features</h2>
            <ul className={styles.features}>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          </section>
          <section>
            <h2>My contribution</h2>
            <p>{project.contribution}</p>
          </section>
          <section>
            <h2>Technology stack</h2>
            <ul className={styles.stack}>{project.stack.map(tech => <li key={tech}>{tech}</li>)}</ul>
          </section>
        </div>
      </div>
      <footer>
        <div>
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live Website <ArrowUpRight size={16} aria-hidden/></a>}
          <a href={project.repositoryUrl.replace(/\.git$/, "")} target="_blank" rel="noopener noreferrer">Source Code <ArrowUpRight size={16} aria-hidden/></a>
        </div>
        <div>
          <Link href={`/projects/${previous.id}`}><ArrowLeft size={17} aria-hidden/> Previous Project</Link>
          <Link href={`/projects/${next.id}`}>Next Project <ArrowRight size={17} aria-hidden/></Link>
        </div>
      </footer>
    </main>
    </>
  );
}
