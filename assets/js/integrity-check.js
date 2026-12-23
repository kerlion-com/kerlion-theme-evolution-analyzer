export async function verifyPublishedFiles(){
  const manifestUrl = new URL("../integrity.json", import.meta.url);
  const response = await fetch(manifestUrl, { cache: "no-store" });
  if (!response.ok) throw new Error("Integrity manifest unavailable");
  const manifest = await response.json();
  if (!manifest || manifest.algorithm !== "SHA-256" || !Array.isArray(manifest.files)) {
    throw new Error("Invalid integrity manifest");
  }
  const encoder = new TextEncoder();
  const failures = [];
  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== "string" || typeof entry.sha256 !== "string") {
      failures.push("invalid manifest entry");
      continue;
    }
    const url = new URL("../" + entry.path.replace(/^\/+/, ""), import.meta.url);
    if (url.origin !== location.origin) {
      failures.push(entry.path);
      continue;
    }
    const fileResponse = await fetch(url, { cache: "no-store" });
    if (!fileResponse.ok) {
      failures.push(entry.path);
      continue;
    }
    const digest = await crypto.subtle.digest("SHA-256", await fileResponse.arrayBuffer());
    const actual = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    if (actual !== entry.sha256) failures.push(entry.path);
  }
  return { valid: failures.length === 0, failures };
}