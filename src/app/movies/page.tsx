import { permanentRedirect } from "next/navigation";

export default function MoviesRedirectPage() {
  permanentRedirect("/");
}
