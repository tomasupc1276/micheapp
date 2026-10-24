import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function BackLink({ href, label = "Volver" }: { href: string; label?: string }) {
  return (
    <Link href={href} aria-label={label} className="mb-4 inline-flex text-primary">
      <ArrowLeft className="size-6" />
    </Link>
  );
}
