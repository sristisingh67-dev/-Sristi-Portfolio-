import { notFound } from "next/navigation";
import Portfolio from "../../Portfolio";
import { studies, studyParams } from "@/data/caseStudies";

export function generateStaticParams() {
  return studyParams();
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = studies.findIndex(item => item.id === slug);
  if (index < 0) notFound();
  return <Portfolio initialWork={index}/>;
}

