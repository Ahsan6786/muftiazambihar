import { createAdminItemHandlers } from "@/lib/admin-crud";
import { serviceResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(serviceResource);

