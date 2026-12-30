import { redirect } from "next/navigation";
import { getWeeklyIssues } from "@/lib/ssk-ai";
import { broadcastPath } from "@/lib/ssk-ai/broadcast";

export default function LatestBroadcast() {
  const issue = getWeeklyIssues().find((each) => (each.stories?.length ?? 0) + (each.briefs?.items.length ?? 0) > 0);
  redirect(issue ? broadcastPath(issue.slug) : "/ssk-ai/tech-news");
}
