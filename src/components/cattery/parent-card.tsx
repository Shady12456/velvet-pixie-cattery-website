import Link from "next/link";

import { MediaFrame } from "@/components/ui/media-frame";
import { ageFrom, breedLabels, formatBirth, formatDate, roleLabels, type Cat } from "@/data";

type ParentCardProps = {
  cat: Cat;
  index?: number;
};

export function ParentCard({ cat }: ParentCardProps) {
  const hcm = cat.health.find((test) => test.key === "hcm-echo");
  const photo = cat.photos?.[0];
  const born = formatBirth(cat.born);
  const age = ageFrom(cat.born);
  const colour = [cat.colour, cat.pattern.toLowerCase()].filter(Boolean).join(" ");
  const breed = breedLabels[cat.breed];

  return (
    <article className="group flex h-full flex-col border border-stone bg-ivory transition-colors duration-500 hover:border-champagne">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- photos may come from a storage host unknown at build time
        <img
          src={photo.url}
          alt={photo.alt ?? `${cat.callName}, ${breed} at Velvet Pixie Cattery`}
          width={photo.width}
          height={photo.height}
          className="aspect-[4/5] w-full border-b border-stone object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <MediaFrame
          label={`${cat.callName} · ${breed}`}
          aspect="portrait"
          tone={cat.breed === "sphynx" ? "champagne" : "plum"}
          showNote={false}
        />
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[0.75rem] uppercase tracking-[0.22em] text-gold-ink">
            {roleLabels[cat.role]}
          </span>
          <span className="text-[0.75rem] uppercase tracking-[0.16em] text-espresso-muted">
            {breed}
          </span>
        </div>

        <h3 className="mt-3 text-[1.5rem] leading-tight text-espresso">
          <Link href={`/kings-and-queens/${cat.slug}`} className="link-underline">
            {cat.callName}
          </Link>
        </h3>
        {cat.registeredName ? (
          <p className="mt-1 text-[0.9375rem] italic text-espresso-muted">{cat.registeredName}</p>
        ) : null}

        {born || colour || age ? (
          <dl className="mt-5 grid gap-2 border-t border-stone pt-4 text-[0.875rem]">
            {born ? (
              <div className="flex justify-between gap-3">
                <dt className="text-espresso-muted">Born</dt>
                <dd className="text-espresso-soft">{born}</dd>
              </div>
            ) : null}
            {colour ? (
              <div className="flex justify-between gap-3">
                <dt className="text-espresso-muted">Colour</dt>
                <dd className="text-espresso-soft">{colour}</dd>
              </div>
            ) : null}
            {age && age !== "—" ? (
              <div className="flex justify-between gap-3">
                <dt className="text-espresso-muted">Age</dt>
                <dd className="text-espresso-soft">{age}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        {hcm ? (
          <p className="mt-4 flex items-start gap-2 border-t border-stone pt-4 text-[0.8125rem] leading-relaxed text-espresso-muted">
            <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rotate-45 bg-sage-ink" />
            <span>
              <span className="text-espresso-soft">HCM echo clear</span> · {formatDate(hcm.date)}
            </span>
          </p>
        ) : null}

        <Link
          href={`/kings-and-queens/${cat.slug}`}
          className="mt-auto inline-flex items-center gap-2 pt-5 text-[0.8125rem] uppercase tracking-[0.18em] text-plum transition-colors group-hover:text-plum-deep"
        >
          <span className="link-underline">Full profile &amp; records</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}
