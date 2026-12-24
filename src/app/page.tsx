import Portfolio from "./Portfolio";
import projects from "../../public/projects/projects.json";

export default async function HomePage({ searchParams }: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project } = await searchParams;
  const index = projects.findIndex(item => item.id === project);
  return <Portfolio initialWork={index < 0 ? undefined : index}/>;
}
