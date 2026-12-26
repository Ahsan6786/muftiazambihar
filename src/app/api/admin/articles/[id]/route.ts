import { createAdminItemHandlers } from "@/lib/admin-crud";
import { articleResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(articleResource);

