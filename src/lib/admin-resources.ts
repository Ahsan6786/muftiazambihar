import {
  biographySections,
  educations,
  teachers,
  religiousServices,
  fatwas,
  books,
  articles,
  speeches,
  achievements,
  galleryItems,
} from "@/db";
import {
  biographySchema,
  educationSchema,
  teacherSchema,
  religiousServiceSchema,
  fatwaSchema,
  bookSchema,
  articleSchema,
  speechSchema,
  achievementSchema,
  gallerySchema,
} from "./validators";
import type { CrudResourceConfig } from "./admin-crud";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const biographyResource: CrudResourceConfig<any> = {
  table: biographySections,
  idColumn: biographySections.id,
  orderByColumn: biographySections.sortOrder,
  schema: biographySchema,
  entityType: "biography",
  publicSection: "biography",
  richHtmlFields: ["contentEn", "contentUr", "contentHi"],
  getSlugSource: (d) => d.titleEn || d.titleUr || "biography-section",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Biography Section",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const educationResource: CrudResourceConfig<any> = {
  table: educations,
  idColumn: educations.id,
  orderByColumn: educations.sortOrder,
  schema: educationSchema,
  entityType: "education",
  publicSection: "education",
  richHtmlFields: ["descriptionEn", "descriptionUr", "descriptionHi"],
  getSlugSource: (d) => d.degreeEn || d.degreeUr || "education",
  getActivityTitle: (d) => d.degreeEn || d.degreeUr || "Education Entry",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const teacherResource: CrudResourceConfig<any> = {
  table: teachers,
  idColumn: teachers.id,
  orderByColumn: teachers.sortOrder,
  schema: teacherSchema,
  entityType: "teacher",
  publicSection: "teachers",
  richHtmlFields: ["bioEn", "bioUr", "bioHi"],
  getSlugSource: (d) => d.nameEn || d.nameUr || "teacher",
  getActivityTitle: (d) => d.nameEn || d.nameUr || "Teacher Entry",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const serviceResource: CrudResourceConfig<any> = {
  table: religiousServices,
  idColumn: religiousServices.id,
  orderByColumn: religiousServices.sortOrder,
  schema: religiousServiceSchema,
  entityType: "service",
  publicSection: "services",
  richHtmlFields: ["contentEn", "contentUr", "contentHi"],
  getSlugSource: (d) => d.titleEn || d.titleUr || "religious-service",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Religious Service",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const fatwaResource: CrudResourceConfig<any> = {
  table: fatwas,
  idColumn: fatwas.id,
  orderByColumn: fatwas.id,
  schema: fatwaSchema,
  entityType: "fatwa",
  publicSection: "fatwas",
  richHtmlFields: [
    "questionEn",
    "questionUr",
    "questionHi",
    "answerEn",
    "answerUr",
    "answerHi",
    "arabicReferences",
  ],
  getSlugSource: (d) =>
    `fatwa-${d.fatwaNumber}-${d.questionTitleEn || d.questionTitleUr || "verdict"}`,
  getActivityTitle: (d) =>
    `Fatwa #${d.fatwaNumber}: ${d.questionTitleEn || d.questionTitleUr || ""}`,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const bookResource: CrudResourceConfig<any> = {
  table: books,
  idColumn: books.id,
  orderByColumn: books.id,
  schema: bookSchema,
  entityType: "book",
  publicSection: "books",
  richHtmlFields: ["descriptionEn", "descriptionUr", "descriptionHi"],
  getSlugSource: (d) => d.titleEn || d.titleUr || "book",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Book",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const articleResource: CrudResourceConfig<any> = {
  table: articles,
  idColumn: articles.id,
  orderByColumn: articles.id,
  schema: articleSchema,
  entityType: "article",
  publicSection: "articles",
  richHtmlFields: ["contentEn", "contentUr", "contentHi"],
  getSlugSource: (d) => d.titleEn || d.titleUr || "article",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Article",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const speechResource: CrudResourceConfig<any> = {
  table: speeches,
  idColumn: speeches.id,
  orderByColumn: speeches.id,
  schema: speechSchema,
  entityType: "speech",
  publicSection: "speeches",
  richHtmlFields: ["descriptionEn", "descriptionUr", "descriptionHi"],
  getSlugSource: (d) => d.titleEn || d.titleUr || "speech",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Speech",
  transformInput: (d) => ({
    recordedDate: d.recordedDate ? new Date(d.recordedDate) : null,
  }),
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const achievementResource: CrudResourceConfig<any> = {
  table: achievements,
  idColumn: achievements.id,
  orderByColumn: achievements.sortOrder,
  schema: achievementSchema,
  entityType: "achievement",
  publicSection: "achievements",
  richHtmlFields: ["descriptionEn", "descriptionUr", "descriptionHi"],
  getSlugSource: (d) => d.titleEn || d.titleUr || "achievement",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Achievement",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const galleryResource: CrudResourceConfig<any> = {
  table: galleryItems,
  idColumn: galleryItems.id,
  orderByColumn: galleryItems.sortOrder,
  schema: gallerySchema,
  entityType: "gallery",
  publicSection: "gallery",
  getSlugSource: (d) => d.titleEn || d.titleUr || "gallery-item",
  getActivityTitle: (d) => d.titleEn || d.titleUr || "Gallery Item",
};

