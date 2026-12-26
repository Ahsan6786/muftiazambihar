import { createAdminItemHandlers } from "@/lib/admin-crud";
import { bookResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(bookResource);

