import { StaticPage } from "@/components/static-page";
import { getIssuePath, getLatestIssue } from "@/lib/ssk-ai";

export default function HomePage() {
  // The "latest briefing" card used to hardcode one edition and silently went stale.
  const latest = getLatestIssue();
  return (
    <StaticPage
      page="home"
      tokens={{
        SSK_LATEST_HREF: getIssuePath(latest),
        SSK_LATEST_TITLE: latest.cardTitle,
        SSK_LATEST_DATE: latest.dateLabel,
        SSK_LATEST_THEME: latest.theme,
      }}
    />
  );
}
