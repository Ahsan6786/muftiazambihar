import { createAdminCollectionHandlers } from "@/lib/admin-crud";
import { teacherResource } from "@/lib/admin-resources";
export const { GET, POST } = createAdminCollectionHandlers(teacherResource);

