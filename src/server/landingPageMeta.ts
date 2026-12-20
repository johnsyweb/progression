function metaDescription(html: string): string {
  const match = /<meta\s+name="description"\s+content="([^"]*)"/s.exec(html);
  return match?.[1] ?? "";
}

function fillMetaContent(
  html: string,
  attribute: string,
  name: string,
  content: string
): string {
  const placeholder = new RegExp(
    `(<meta\\s+${attribute}="${name}"\\s+content=")(")`,
    "s"
  );
  return html.replace(placeholder, `$1${content}$2`);
}

export function fillLandingPageMeta(
  html: string,
  pageUrl: string,
  imageUrl: string
): string {
  const withLinks = html
    .replace(
      /<link rel="canonical" href="" \/>/,
      `<link rel="canonical" href="${pageUrl}" />`
    )
    .replace(/("url":\s*)""/g, `$1"${pageUrl}"`)
    .replace(/("item":\s*)""/g, `$1"${pageUrl}"`);

  const withMeta = [
    ["property", "og:url", pageUrl],
    ["property", "og:description", metaDescription(html)],
    ["property", "og:image", imageUrl],
    ["name", "twitter:image", imageUrl],
  ].reduce(
    (current, [attribute, name, content]) =>
      fillMetaContent(current, attribute, name, content),
    withLinks
  );

  return withMeta;
}
