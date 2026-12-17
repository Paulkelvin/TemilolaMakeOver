import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "./env";

// Server-side reads. The token is only defined on the server (it is not a
// NEXT_PUBLIC_ variable), and it lets this client keep working once the dataset is
// made private. A dedicated read-only (Viewer) token is preferred; the write token is
// the fallback so nothing breaks if no read token has been created yet.
const readToken =
  process.env.SANITY_API_READ_TOKEN ??
  process.env.SANITY_API_TOKEN ??
  process.env.SANITY_API_WRITE_TOKEN;

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  ...(readToken ? { token: readToken } : {}),
});
