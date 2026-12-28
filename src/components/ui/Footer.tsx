import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="column flex justify-between gap-6 pb-8 text-base text-silver">
      <p>&copy; 2026 {site.name}</p>
      <p>{site.location}</p>
    </footer>
  );
}
