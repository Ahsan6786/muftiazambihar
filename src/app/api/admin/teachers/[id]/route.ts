import { createAdminItemHandlers } from "@/lib/admin-crud";
import { teacherResource } from "@/lib/admin-resources";
export const { PATCH, DELETE } = createAdminItemHandlers(teacherResource);

