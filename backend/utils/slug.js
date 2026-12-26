const Website = require("../models/website.model");

/** 3-40 letters / numbers / dashes, no dash at the start or end. */
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/** Sub-domains the platform itself uses - never a client website. */
const RESERVED = new Set(["www", "api", "app", "admin", "mail", "smtp", "ftp", "webmail", "cpanel", "webgmbapi", "gmbemployee", "gmbwebadmin", "gmb"]);

const cleanSlug = (s) =>
  String(s || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40)
    .replace(/^-|-$/g, "");

/**
 * null = free, otherwise the reason it can't be used.
 * Old addresses of other websites stay blocked: they still redirect visitors to that website.
 */
async function slugProblem(slug, exceptId = null) {
  if (!SLUG_RE.test(slug)) return "Use 3-40 letters, numbers and dashes.";
  if (RESERVED.has(slug)) return "This address is reserved.";
  const taken = await Website.exists({
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
    $or: [{ slug }, { previousSlugs: slug }],
  });
  return taken ? "This address is already taken." : null;
}

module.exports = { SLUG_RE, cleanSlug, slugProblem };
