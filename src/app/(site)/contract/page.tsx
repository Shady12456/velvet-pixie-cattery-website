import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleBody } from "@/components/care/article-body";
import { PrintButton } from "@/components/contract/print-button";
import { Ornament } from "@/components/ui/ornament";
import { PageCta } from "@/components/ui/page-cta";
import { PageIntro } from "@/components/ui/page-intro";
import { formatDate } from "@/data";
import { getPublishedContract } from "@/lib/cms";
import { createMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

// Always read the contract live: publishing or hiding it must take effect on
// the next request, not after an ISR window.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const contract = await getPublishedContract();

  if (!contract) {
    return { title: "Adoption contract", robots: { index: false, follow: false } };
  }

  return createMetadata({
    title: contract.title,
    description: contract.summary || `The adoption contract used by ${siteConfig.name}.`,
    path: "/contract",
  });
}

export default async function ContractPage() {
  const contract = await getPublishedContract();
  if (!contract) notFound();

  const published = contract.publishedAt ? formatDate(contract.publishedAt.slice(0, 10)) : "";
  const updated = contract.updatedAt ? formatDate(contract.updatedAt.slice(0, 10)) : "";

  return (
    <>
      <PageIntro
        path="/contract"
        tone="cocoa"
        eyebrow="Adoption contract"
        breadcrumb="Home"
        title={contract.title}
        lead={contract.summary}
        aside={
          <div className="border border-ivory/20 bg-ivory/5 p-6">
            <dl className="grid gap-3 text-[0.875rem]">
              {contract.version ? (
                <div className="flex items-baseline justify-between gap-4 border-b border-ivory/15 pb-3">
                  <dt className="text-[0.625rem] uppercase tracking-[0.18em] text-ivory/60">Version</dt>
                  <dd className="text-ivory">{contract.version}</dd>
                </div>
              ) : null}
              {published ? (
                <div className="flex items-baseline justify-between gap-4 border-b border-ivory/15 pb-3">
                  <dt className="text-[0.625rem] uppercase tracking-[0.18em] text-ivory/60">
                    In force
                  </dt>
                  <dd className="text-ivory">{published}</dd>
                </div>
              ) : null}
              {updated ? (
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[0.625rem] uppercase tracking-[0.18em] text-ivory/60">
                    Last revised
                  </dt>
                  <dd className="text-ivory">{updated}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-5 flex flex-col gap-2.5">
              {contract.pdfUrl ? (
                <a
                  href={contract.pdfUrl}
                  download
                  className="inline-flex items-center justify-center rounded-[2px] bg-champagne px-5 py-3 text-[0.8125rem] uppercase tracking-[0.16em] text-espresso transition-colors hover:bg-champagne-light"
                >
                  Download the PDF
                </a>
              ) : null}
              <PrintButton />
            </div>
            <p className="mt-4 text-[0.75rem] leading-relaxed text-ivory/75">
              Read it before you reserve. Nothing here is binding until both parties sign.
            </p>
          </div>
        }
      />

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <article className="max-w-3xl">
            <ArticleBody sections={contract.sections} numbered={false} />

            <div className="mt-12 border-t border-stone pt-6">
              <p className="text-[0.875rem] leading-relaxed text-espresso-muted">
                Questions about a clause? Write to{" "}
                <a href={`mailto:${siteConfig.emails.adoptions}`} className="inline-link">
                  {siteConfig.emails.adoptions}
                </a>{" "}
                before you apply — we would rather answer than have you sign something you are unsure
                about.
              </p>
            </div>
          </article>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-stone bg-ivory p-6">
              <Ornament className="text-gold-ink" />
              <p className="eyebrow eyebrow-muted mt-4">On this page</p>
              <ol className="mt-4 space-y-2.5 text-[0.875rem]">
                {contract.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="inline-link text-espresso-soft">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
              <Link
                href="/apply"
                className="mt-6 inline-block rounded-[2px] bg-plum px-4 py-2.5 text-[0.6875rem] uppercase tracking-[0.14em] text-ivory hover:bg-plum-deep"
              >
                Start an application
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <PageCta
        title="Read it, then apply."
        description="The contract is the same document for every placement. The application is how we make sure the match is right before either of us signs anything."
        secondaryHref="/process"
        secondaryLabel="See the whole process"
        note={`Adoptions: ${siteConfig.emails.adoptions} · Health: ${siteConfig.emails.health}`}
      />
    </>
  );
}
