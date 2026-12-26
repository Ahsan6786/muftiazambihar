import { revalidatePath } from "next/cache";
import { LOCALES } from "@/i18n/config";

export function revalidatePublicSection(sectionPath = "") {
  for (const loc of LOCALES) {
    revalidatePath(`/${loc}`);
    if (sectionPath) {
      revalidatePath(`/${loc}/${sectionPath.replace(/^\//, "")}`);
    }
  }
}

