import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { educationResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(educationResource);

