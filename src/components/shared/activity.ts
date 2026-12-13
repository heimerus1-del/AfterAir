import type { ActivityItem } from "@/types";
import { formatDay } from "@/utils/dates";

/** Plain-language line for one item in the recent activity list. */
export function describeActivity(item: ActivityItem): string {
  switch (item.kind) {
    case "assessment_updated":
      return "Exposure assessment updated";
    case "assessment_completed":
      return "Exposure assessment completed";
    case "journal_added":
      return `Journal entry added for ${formatDay(item.detail, "d MMM")}`;
    case "journal_edited":
      return `Journal entry for ${formatDay(item.detail, "d MMM")} edited`;
    case "journal_deleted":
      return `Journal entry for ${formatDay(item.detail, "d MMM")} deleted`;
    case "report_exported":
      return `Handover report ${item.detail}`;
  }
}
