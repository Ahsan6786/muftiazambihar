import { createAdminItemHandlers } from "@/lib/admin-crud";
import { galleryResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(galleryResource);

