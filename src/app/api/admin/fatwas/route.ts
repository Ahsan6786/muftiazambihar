import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { fatwaResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(fatwaResource);

