import Image from "next/image";

export function ArticleImage({
  url,
  width,
  height,
  alt,
  caption,
}: {
  url?: string;
  width?: number;
  height?: number;
  alt?: string;
  caption?: string;
}) {
  if (!url || !width || !height) return null;

  // Portrait photos are held narrow so one picture never fills the whole screen.
  const portrait = height > width;

  return (
    <figure className={`my-8 mx-auto ${portrait ? "max-w-sm" : "max-w-full"}`}>
      <Image
        src={url}
        alt={alt ?? ""}
        width={width}
        height={height}
        sizes={portrait ? "(max-width: 640px) 100vw, 384px" : "(max-width: 768px) 100vw, 720px"}
        className="w-full h-auto rounded-2xl border border-border shadow-lg"
      />
      {caption && <figcaption className="mt-2 text-center text-sm text-text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function ArticleVideo({ url, posterUrl, caption }: { url?: string; posterUrl?: string; caption?: string }) {
  if (!url) return null;

  return (
    <figure className="my-8 mx-auto max-w-sm">
      <video
        src={url}
        poster={posterUrl}
        controls
        playsInline
        preload={posterUrl ? "none" : "metadata"}
        className="w-full aspect-[9/16] rounded-2xl border border-border shadow-lg bg-black"
      />
      {caption && <figcaption className="mt-2 text-center text-sm text-text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function ArticleTable({ rows, caption }: { rows?: { _key: string; cells?: string[] }[]; caption?: string }) {
  if (!rows?.length) return null;
  const [head, ...body] = rows;

  return (
    <figure className="my-8 overflow-x-auto">
      <table className="w-full text-left text-sm border border-border">
        <thead>
          <tr>
            {head.cells?.map((cell, i) => (
              <th key={i} scope="col" className="border border-border px-4 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row) => (
            <tr key={row._key}>
              {row.cells?.map((cell, i) => (
                <td key={i} className="border border-border px-4 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {caption && <figcaption className="mt-2 text-center text-sm text-text-muted">{caption}</figcaption>}
    </figure>
  );
}