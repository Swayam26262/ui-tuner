"use client";

import Image from "next/image";

type Issue = {
  id: string;
  severity: "low" | "medium" | "high";
  message: string;
  coords?: { x: number; y: number; w: number; h: number };
};

export default function AnnotatedImage(props: {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  issues: Issue[];
  activeIssueId?: string | null;
  onSelectIssue?: (id: string | null) => void;
}) {
  const w = props.imageWidth || 1;
  const h = props.imageHeight || 1;

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-zinc-900 bg-zinc-950">
      <Image
        src={props.imageUrl}
        alt="Uploaded screenshot"
        width={props.imageWidth || 1200}
        height={props.imageHeight || 800}
        className="h-auto w-full"
        unoptimized
      />

      {props.issues
        .filter((i) => i.coords)
        .map((i, idx) => {
          const c = i.coords!;
          const left = `${(c.x / w) * 100}%`;
          const top = `${(c.y / h) * 100}%`;
          const width = `${(c.w / w) * 100}%`;
          const height = `${(c.h / h) * 100}%`;

          const active = props.activeIssueId === i.id;
          const color =
            i.severity === "high" ? "border-red-500" : i.severity === "medium" ? "border-amber-500" : "border-sky-500";

          return (
            <button
              key={i.id}
              type="button"
              onClick={() => props.onSelectIssue?.(i.id)}
              className={`absolute ${color} ${active ? "bg-red-500/10" : "bg-transparent"} border-2`}
              style={{ left, top, width, height }}
              aria-label={`Issue ${idx + 1}`}
            />
          );
        })}

      {props.activeIssueId ? (
        <button
          type="button"
          onClick={() => props.onSelectIssue?.(null)}
          className="absolute right-2 top-2 rounded-md border border-zinc-800 bg-zinc-950/80 px-2 py-1 text-xs text-zinc-200 backdrop-blur"
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}
