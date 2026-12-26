import { createAdminItemHandlers } from "@/lib/admin-crud";
import { speechResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(speechResource);

