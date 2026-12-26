import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { bookResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(bookResource);

