import { Directory, directoryMetadata } from "./Directory";

/**
 * /business with no filters: cached HTML, the same for everyone, rebuilt every couple of minutes
 * so new businesses show up (the directory data is cached for as long). Links with ?city=,
 * ?type=, ?q= or ?page= are sent to ./search by src/proxy.ts.
 */
export const revalidate = 120;

export const metadata = directoryMetadata({});

export default function BusinessDirectoryPage() {
  return <Directory params={{}} />;
}
