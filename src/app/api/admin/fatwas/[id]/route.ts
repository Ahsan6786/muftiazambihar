import { createAdminItemHandlers } from "@/lib/admin-crud";
import { fatwaResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(fatwaResource);

