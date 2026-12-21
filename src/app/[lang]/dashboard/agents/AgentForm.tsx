"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import toast from "react-hot-toast";

import type { Agent } from "@/db/schema";
import { fill, localePath, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/listing";
import { PHOTO_TYPES } from "@/lib/photo";
import type { CommandResult } from "@/lib/staff-commands";
import { uploadPhoto } from "@/lib/upload-photo";

import { fileClass, inputClass, labelClass } from "../fields";
import {
  createAgentAction,
  deleteAgentAction,
  updateAgentAction,
} from "./actions";

// The form's fields as the command expects them.
function agentFields(form: FormData, agent?: Agent) {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    id: agent?.id,
    name: text("name"),
    phone: text("phone"),
    whatsapp: text("whatsapp"),
    photo: text("photo"),
    // A language the site does not enable keeps its saved text.
    description: {
      ...agent?.description,
      ...Object.fromEntries(
        locales.map((locale) => [locale, text(`description.${locale}`)]),
      ),
    },
  };
}

export default function AgentForm({
  agent,
  locale,
  canUpload,
  t,
  editor,
  errors,
}: {
  agent?: Agent;
  locale: Locale;
  canUpload: boolean;
  t: Dictionary["agentEditor"];
  editor: Dictionary["editor"];
  errors: Dictionary["errors"];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const photo = useRef<HTMLInputElement>(null);

  const replacePhoto = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const address = await uploadPhoto(file);
      if (photo.current) photo.current.value = address;
    } catch (error) {
      console.error(error);
      toast.error(editor.uploadFailed);
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const perform = (action: () => Promise<CommandResult>, success: string) => {
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success(success);
        router.push(localePath(locale, "/dashboard/agents"));
      } else {
        toast.error(fill(errors[result.error], {}));
      }
    });
  };

  return (
    // The fields are uncontrolled and the form is not reset, so a refused save
    // keeps what the person typed.
    <form
      className="text-dark flex max-w-3xl flex-col gap-6 dark:text-white"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = agentFields(new FormData(event.currentTarget), agent);
        perform(
          () => (agent ? updateAgentAction(fields) : createAgentAction(fields)),
          t.saved,
        );
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          {editor.name}
          <input
            className={inputClass}
            name="name"
            maxLength={100}
            defaultValue={agent?.name}
            required
          />
        </label>
        <label className={labelClass}>
          {t.phone}
          <input
            className={inputClass}
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={agent?.phone}
            required
          />
        </label>
        <label className={labelClass}>
          {t.whatsapp}
          <input
            className={inputClass}
            name="whatsapp"
            type="tel"
            maxLength={30}
            defaultValue={agent?.whatsapp ?? ""}
          />
        </label>
        <label className={labelClass}>
          {t.photo}
          <input
            ref={photo}
            className={inputClass}
            name="photo"
            defaultValue={agent?.photo ?? ""}
          />
        </label>
      </div>
      {canUpload && (
        <label className={labelClass}>
          {uploading ? editor.uploading : t.upload}
          <input
            type="file"
            className={fileClass}
            accept={Object.keys(PHOTO_TYPES).join(",")}
            disabled={uploading}
            onChange={(event) => void replacePhoto(event.currentTarget)}
          />
        </label>
      )}
      {locales.map((language) => (
        <label key={language} className={labelClass}>
          {fill(editor.description, { language: editor.languages[language] })}
          <textarea
            className={inputClass}
            name={`description.${language}`}
            rows={5}
            maxLength={MAX_DESCRIPTION_LENGTH}
            defaultValue={agent?.description[language]}
          />
        </label>
      ))}
      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          disabled={pending || uploading}
          className="button-primary rounded-full px-6 py-2 text-base"
        >
          {editor.save}
        </button>
        {agent && (
          <button
            type="button"
            disabled={pending}
            className="button-outline rounded-full px-6 py-2 text-base"
            onClick={() => {
              if (!window.confirm(fill(t.deletePrompt, { name: agent.name })))
                return;
              perform(() => deleteAgentAction({ id: agent.id }), t.deleted);
            }}
          >
            {editor.delete}
          </button>
        )}
      </div>
    </form>
  );
}
