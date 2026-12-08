import type { Metadata } from "next";
import { Directory, directoryMetadata } from "../Directory";

/**
 * The directory with filters or a search (?city=, ?type=, ?q=, ?page=). src/proxy.ts sends those
 * links here; the address bar keeps /business?…. Rendered per request, from cached data.
 */
export async function generateMetadata({ searchParams }: PageProps<"/business/search">): Promise<Metadata> {
  return directoryMetadata(await searchParams);
}

export default async function BusinessSearchPage({ searchParams }: PageProps<"/business/search">) {
  return <Directory params={await searchParams} />;
}
