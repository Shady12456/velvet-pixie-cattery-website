import Link from "next/link";

import { setContractVisibility } from "@/app/admin/actions";
import { ContractForm, type ContractFormValues } from "@/components/admin/contract-form";
import { StatusControl } from "@/components/admin/status-control";
import { contractDraft, formatDate } from "@/data";
import { getContract } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function AdminContractPage() {
  const contract = await getContract();
  const published = contract?.status === "published";
  const updated = contract?.updated_at ? formatDate(contract.updated_at.slice(0, 10)) : "";

  const values: ContractFormValues = {
    title: contract?.title ?? contractDraft.title,
    version: contract?.version ?? contractDraft.version,
    summary: contract?.summary ?? contractDraft.summary,
    content: contract?.content_mdx ?? contractDraft.body,
    pdfUrl: contract?.pdf_url ?? "",
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.6875rem] uppercase tracking-[0.2em] text-gold-ink">Adoption</p>
          <h1 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.3rem)] leading-tight text-espresso">
            The contract
          </h1>
          <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-espresso-muted">
            Every placement is signed against this document. It stays hidden from visitors until you
            turn it on, and saving an edit never publishes it.
          </p>
        </div>
        {published ? (
          <Link
            href="/contract"
            className="text-[0.6875rem] uppercase tracking-[0.14em] text-plum hover:text-plum-deep"
          >
            View the live contract →
          </Link>
        ) : null}
      </header>

      <section className="border border-stone bg-ivory p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.75rem] uppercase tracking-[0.18em] text-espresso-muted">Visibility</p>
            <p className="mt-1 text-[0.9375rem] text-espresso">
              {published ? (
                <>
                  Live at{" "}
                  <Link href="/contract" className="text-plum hover:text-plum-deep">
                    /contract
                  </Link>
                  {contract?.published_at
                    ? ` since ${formatDate(contract.published_at.slice(0, 10))}`
                    : ""}
                  .
                </>
              ) : (
                "Hidden. Visitors get a 404 and the footer link is not rendered."
              )}
            </p>
            {updated ? (
              <p className="mt-1 text-[0.8125rem] text-espresso-muted">Last edited {updated}.</p>
            ) : null}
          </div>
          <StatusControl
            action={setContractVisibility}
            id={contract?.id ?? ""}
            field="status"
            current={published ? "published" : "draft"}
            options={[
              { value: "draft", label: "Hidden" },
              { value: "published", label: "Visible to adopters" },
            ]}
          />
        </div>
      </section>

      <section className="border-l-2 border-champagne bg-sand/30 px-5 py-4">
        <p className="text-[0.9375rem] leading-relaxed text-espresso-soft">
          <span className="uppercase tracking-[0.16em] text-espresso">Before you publish:</span> this
          is a template, not legal advice. Have your attorney read it, replace the bracketed fields
          with your own terms, then turn visibility on. Publishing the untouched draft is allowed but
          unwise.
        </p>
      </section>

      <ContractForm values={values} />
    </div>
  );
}
