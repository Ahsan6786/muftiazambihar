import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { speechResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(speechResource);

