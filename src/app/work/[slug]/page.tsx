import { notFound } from "next/navigation";
import Portfolio from "../../Portfolio";
import { projectMetadata, studies, studyParams } from "@/data/caseStudies";

export function generateStaticParams() {
  return studyParams();
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return projectMetadata((await params).slug);
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const index = studies.findIndex(item => item.id === slug);
  if (index < 0) notFound();
  return <Portfolio initialWork={index}/>;
}

