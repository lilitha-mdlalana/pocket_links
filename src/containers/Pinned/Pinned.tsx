import Head from "next/head";
import { MdPushPin } from "react-icons/md";
import { SerializedLink } from "@/types/types";
import DashboardLayout from "@/layouts/DashboardLayout";
import EmptyState from "@/components/EmptyState/EmptyState";
import ErrorState from "@/components/EmptyState/ErrorState";
import LinkList from "@/components/LinkList/LinkList";
import PageHeader from "@/components/LinkList/PageHeader";
import SortMenu from "@/components/LinkList/SortMenu";
import ViewToggle from "@/components/LinkList/ViewToggle";
import { useViewMode } from "@/hooks/useViewMode";
import { PINNED_TINT } from "@/styles/tokens";

interface PinnedProps {
  links: SerializedLink[];
  categoryOrder?: string[];
  error?: string;
}

function Pinned({ links, categoryOrder, error }: PinnedProps) {
  const [viewMode, setViewMode] = useViewMode();

  const head = (
    <Head>
      <title>Pinned · Pocket Links</title>
      <meta name="description" content="Your pinned links" />
    </Head>
  );

  if (error) {
    return (
      <>
        {head}
        <PageHeader title="Pinned" tint={PINNED_TINT} />
        <ErrorState title="Couldn't load your pinned links" />
      </>
    );
  }

  return (
    <>
      {head}
      <PageHeader title="Pinned" tint={PINNED_TINT} count={`${links.length} ${links.length === 1 ? "link" : "links"}`}>
        {links.length > 0 && <SortMenu options={["newest", "oldest", "title"]} />}
        {links.length > 0 && <ViewToggle mode={viewMode} onChange={setViewMode} />}
      </PageHeader>

      {links.length === 0 ? (
        <EmptyState icon={MdPushPin} title="No pinned links yet">
          Pin the links you open most, using the pin on any row. They collect here so they&rsquo;re one click away.
        </EmptyState>
      ) : (
        <LinkList links={links} viewMode={viewMode} categoryOrder={categoryOrder} />
      )}
    </>
  );
}

Pinned.Layout = DashboardLayout;

export default Pinned;
