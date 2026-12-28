/** The local page shows this computer's owner everything, so it has no sign-in. */
export const account = null;

/** Loads everything from the local server. The hosted site uses data-hosted.js in place of this file. */
export async function loadData() {
  let response;
  try {
    response = await fetch("/api/data");
  } catch {
    throw new Error("The server isn't responding. Start it again with: npm run arena -- ui");
  }
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}
