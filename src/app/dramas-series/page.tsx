import { permanentRedirect } from "next/navigation";

export default function LegacyDramasSeriesRedirectPage() {
  permanentRedirect("/dramas");
}
