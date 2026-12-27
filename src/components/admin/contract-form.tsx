"use client";

import { useActionState } from "react";

import { saveContract, type ActionState } from "@/app/admin/actions";
import { FormSection, TextAreaField, TextField } from "@/components/admin/fields";
import { FileUploader } from "@/components/admin/file-uploader";
import { FormFeedback, SubmitButton } from "@/components/admin/form-bits";

export type ContractFormValues = {
  title: string;
  version: string;
  summary: string;
  content: string;
  pdfUrl: string;
};

export function ContractForm({ values }: { values: ContractFormValues }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveContract, { ok: true });
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="grid gap-4">
      <FormFeedback state={state} />

      <FormSection
        title="Document"
        description="Markdown-lite: blank lines separate paragraphs, ## starts a numbered clause, - starts a list, > starts a callout."
      >
        <TextField name="title" label="Title" defaultValue={values.title} required error={errors.title} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            name="version"
            label="Version"
            defaultValue={values.version}
            placeholder="1.0"
            hint="Shown beside the date on the public page."
          />
          <TextField
            name="summary"
            label="Standfirst"
            defaultValue={values.summary}
            placeholder="One sentence for the page intro."
          />
        </div>
        <TextAreaField
          name="content"
          label="Body"
          rows={26}
          defaultValue={values.content}
          required
          hint="Brackets are filled in at signing. Clause 11 fixes New Jersey as the governing law."
          error={errors.content}
        />
      </FormSection>

      <FormSection
        title="Download"
        description="Optional. Adopters can always print the page; a PDF is what they sign and keep."
      >
        <FileUploader
          name="pdfUrl"
          folder="contract"
          kind="document"
          initialUrl={values.pdfUrl}
          label="Contract PDF (optional)"
        />
        {errors.pdfUrl ? (
          <p className="text-[0.8125rem] text-rose-ink" role="alert">
            {errors.pdfUrl}
          </p>
        ) : null}
      </FormSection>

      <div>
        <SubmitButton>Save the contract</SubmitButton>
      </div>
    </form>
  );
}
