import { createAdminItemHandlers } from "@/lib/admin-crud";
import { biographyResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(biographyResource);

