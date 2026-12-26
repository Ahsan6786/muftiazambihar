import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { biographyResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(biographyResource);

