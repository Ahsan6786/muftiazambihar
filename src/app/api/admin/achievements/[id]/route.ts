import { createAdminItemHandlers } from "@/lib/admin-crud";
import { achievementResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(achievementResource);

