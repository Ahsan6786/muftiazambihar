import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { serviceResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(serviceResource);

