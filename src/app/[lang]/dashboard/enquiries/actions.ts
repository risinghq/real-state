"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/dal";
import { deleteEnquiry } from "@/lib/enquiry-commands";

export async function deleteEnquiryAction(form: FormData): Promise<void> {
  await requireAdmin();
  const result = await deleteEnquiry({ id: form.get("id") });
  if (!result.ok) throw new Error(`Enquiry not deleted: ${result.error}`);
  revalidatePath("/[lang]/dashboard/enquiries", "page");
}
