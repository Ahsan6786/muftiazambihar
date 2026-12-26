import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { articleResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(articleResource);

