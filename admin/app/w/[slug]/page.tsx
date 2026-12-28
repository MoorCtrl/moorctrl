import { WorkspaceLinkPage } from "@/components/pages/WorkspaceLinkPage";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <WorkspaceLinkPage slug={slug} />;
}
