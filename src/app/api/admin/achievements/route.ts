import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { achievementResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(achievementResource);

