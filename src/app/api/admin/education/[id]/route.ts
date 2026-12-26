import { createAdminItemHandlers } from "@/lib/admin-crud";
import { educationResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(educationResource);

