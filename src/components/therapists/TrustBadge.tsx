import type { TrustBand, TrustScore } from "@/core/models/TrustScore";
import type { Translator } from "@/i18n/Translator";
import { Badge } from "../ui/Badge";

const BAND_TONE: Record<TrustBand, "brand" | "success" | "neutral" | "warning"> = {
  new: "neutral",
  strong: "success",
  good: "brand",
  average: "neutral",
  developing: "warning",
};

/** Shows the band ("Strong", "Good", ...) rather than a precise number, as the plan asks. */
export function TrustBadge({ score, tr }: { score: TrustScore; tr: Translator }) {
  return (
    <Badge tone={BAND_TONE[score.band]}>
      {tr.t.profile.trustTitle}: {tr.t.trust.bands[score.band]}
    </Badge>
  );
}
