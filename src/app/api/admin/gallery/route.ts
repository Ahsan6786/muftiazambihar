import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { galleryResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(galleryResource);

