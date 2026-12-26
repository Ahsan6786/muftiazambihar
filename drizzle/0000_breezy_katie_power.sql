CREATE TYPE "public"."admin_role" AS ENUM('super_admin', 'editor');--> statement-breakpoint
CREATE TYPE "public"."content_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."gallery_category" AS ENUM('historical_photo', 'recent_photo', 'scanned_document');--> statement-breakpoint
CREATE TYPE "public"."media_category" AS ENUM('historical_photo', 'recent_photo', 'audio_lecture', 'video_link', 'book_cover', 'scanned_document', 'pdf_attachment', 'portrait', 'general');--> statement-breakpoint
CREATE TABLE "achievements" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"year" text DEFAULT '' NOT NULL,
	"awarded_by_en" text DEFAULT '' NOT NULL,
	"awarded_by_ur" text DEFAULT '' NOT NULL,
	"awarded_by_hi" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ur" text DEFAULT '' NOT NULL,
	"description_hi" text DEFAULT '' NOT NULL,
	"document_url" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "achievements_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "activity_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"admin_user_id" integer,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text DEFAULT '' NOT NULL,
	"entity_title" text DEFAULT '' NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "admin_role" DEFAULT 'super_admin' NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"category" text DEFAULT 'islamic-jurisprudence' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"excerpt_en" text DEFAULT '' NOT NULL,
	"excerpt_ur" text DEFAULT '' NOT NULL,
	"excerpt_hi" text DEFAULT '' NOT NULL,
	"content_en" text DEFAULT '' NOT NULL,
	"content_ur" text DEFAULT '' NOT NULL,
	"content_hi" text DEFAULT '' NOT NULL,
	"cover_image_url" text DEFAULT '' NOT NULL,
	"attachment_url" text DEFAULT '' NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"meta_title" text DEFAULT '' NOT NULL,
	"meta_description" text DEFAULT '' NOT NULL,
	"og_image" text DEFAULT '' NOT NULL,
	"no_index" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "biography_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"period_label" text DEFAULT '' NOT NULL,
	"content_en" text DEFAULT '' NOT NULL,
	"content_ur" text DEFAULT '' NOT NULL,
	"content_hi" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "biography_sections_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "books" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"subtitle_en" text DEFAULT '' NOT NULL,
	"subtitle_ur" text DEFAULT '' NOT NULL,
	"subtitle_hi" text DEFAULT '' NOT NULL,
	"volume" text DEFAULT '' NOT NULL,
	"language" text DEFAULT 'Urdu' NOT NULL,
	"publication_year" text DEFAULT '' NOT NULL,
	"publisher" text DEFAULT '' NOT NULL,
	"summary_en" text DEFAULT '' NOT NULL,
	"summary_ur" text DEFAULT '' NOT NULL,
	"summary_hi" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ur" text DEFAULT '' NOT NULL,
	"description_hi" text DEFAULT '' NOT NULL,
	"cover_image_url" text DEFAULT '' NOT NULL,
	"pdf_url" text DEFAULT '' NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"meta_title" text DEFAULT '' NOT NULL,
	"meta_description" text DEFAULT '' NOT NULL,
	"og_image" text DEFAULT '' NOT NULL,
	"no_index" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "books_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "contact_inquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "educations" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"degree_en" text DEFAULT '' NOT NULL,
	"degree_ur" text DEFAULT '' NOT NULL,
	"degree_hi" text DEFAULT '' NOT NULL,
	"institution_en" text DEFAULT '' NOT NULL,
	"institution_ur" text DEFAULT '' NOT NULL,
	"institution_hi" text DEFAULT '' NOT NULL,
	"location_en" text DEFAULT '' NOT NULL,
	"location_ur" text DEFAULT '' NOT NULL,
	"location_hi" text DEFAULT '' NOT NULL,
	"period" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ur" text DEFAULT '' NOT NULL,
	"description_hi" text DEFAULT '' NOT NULL,
	"document_url" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "educations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "fatwas" (
	"id" serial PRIMARY KEY NOT NULL,
	"fatwa_number" text NOT NULL,
	"slug" text NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"question_title_en" text DEFAULT '' NOT NULL,
	"question_title_ur" text DEFAULT '' NOT NULL,
	"question_title_hi" text DEFAULT '' NOT NULL,
	"question_en" text DEFAULT '' NOT NULL,
	"question_ur" text DEFAULT '' NOT NULL,
	"question_hi" text DEFAULT '' NOT NULL,
	"answer_en" text DEFAULT '' NOT NULL,
	"answer_ur" text DEFAULT '' NOT NULL,
	"answer_hi" text DEFAULT '' NOT NULL,
	"arabic_references" text DEFAULT '' NOT NULL,
	"pdf_url" text DEFAULT '' NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"meta_title" text DEFAULT '' NOT NULL,
	"meta_description" text DEFAULT '' NOT NULL,
	"og_image" text DEFAULT '' NOT NULL,
	"no_index" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fatwas_fatwa_number_unique" UNIQUE("fatwa_number"),
	CONSTRAINT "fatwas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "gallery_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"category" "gallery_category" DEFAULT 'historical_photo' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"caption_en" text DEFAULT '' NOT NULL,
	"caption_ur" text DEFAULT '' NOT NULL,
	"caption_hi" text DEFAULT '' NOT NULL,
	"year" text DEFAULT '' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"document_url" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gallery_items_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"filename" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer DEFAULT 0 NOT NULL,
	"url" text NOT NULL,
	"storage_provider" text DEFAULT 'local' NOT NULL,
	"category" "media_category" DEFAULT 'general' NOT NULL,
	"external_url" text DEFAULT '' NOT NULL,
	"alt_text" text DEFAULT '' NOT NULL,
	"uploaded_by_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "religious_services" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"period_label" text DEFAULT '' NOT NULL,
	"summary_en" text DEFAULT '' NOT NULL,
	"summary_ur" text DEFAULT '' NOT NULL,
	"summary_hi" text DEFAULT '' NOT NULL,
	"content_en" text DEFAULT '' NOT NULL,
	"content_ur" text DEFAULT '' NOT NULL,
	"content_hi" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "religious_services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "seo_metadata" (
	"id" serial PRIMARY KEY NOT NULL,
	"page_key" text NOT NULL,
	"slug" text DEFAULT '' NOT NULL,
	"meta_title_en" text DEFAULT '' NOT NULL,
	"meta_title_ur" text DEFAULT '' NOT NULL,
	"meta_title_hi" text DEFAULT '' NOT NULL,
	"meta_description_en" text DEFAULT '' NOT NULL,
	"meta_description_ur" text DEFAULT '' NOT NULL,
	"meta_description_hi" text DEFAULT '' NOT NULL,
	"og_image_url" text DEFAULT '' NOT NULL,
	"no_index" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "seo_metadata_page_key_unique" UNIQUE("page_key")
);
--> statement-breakpoint
CREATE TABLE "site_profile" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"full_name_en" text NOT NULL,
	"full_name_ur" text NOT NULL,
	"full_name_hi" text NOT NULL,
	"honorific_titles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"hero_subtitle_en" text DEFAULT '' NOT NULL,
	"hero_subtitle_ur" text DEFAULT '' NOT NULL,
	"hero_subtitle_hi" text DEFAULT '' NOT NULL,
	"short_intro_en" text DEFAULT '' NOT NULL,
	"short_intro_ur" text DEFAULT '' NOT NULL,
	"short_intro_hi" text DEFAULT '' NOT NULL,
	"portrait_url" text DEFAULT '' NOT NULL,
	"phones" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"office_address_en" text DEFAULT '' NOT NULL,
	"office_address_ur" text DEFAULT '' NOT NULL,
	"office_address_hi" text DEFAULT '' NOT NULL,
	"village_address_en" text DEFAULT '' NOT NULL,
	"village_address_ur" text DEFAULT '' NOT NULL,
	"village_address_hi" text DEFAULT '' NOT NULL,
	"office_hours_en" text DEFAULT '' NOT NULL,
	"office_hours_ur" text DEFAULT '' NOT NULL,
	"office_hours_hi" text DEFAULT '' NOT NULL,
	"map_embed_url" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "speeches" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"occasion_en" text DEFAULT '' NOT NULL,
	"occasion_ur" text DEFAULT '' NOT NULL,
	"occasion_hi" text DEFAULT '' NOT NULL,
	"location_en" text DEFAULT '' NOT NULL,
	"location_ur" text DEFAULT '' NOT NULL,
	"location_hi" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ur" text DEFAULT '' NOT NULL,
	"description_hi" text DEFAULT '' NOT NULL,
	"audio_url" text DEFAULT '' NOT NULL,
	"video_url" text DEFAULT '' NOT NULL,
	"thumbnail_url" text DEFAULT '' NOT NULL,
	"duration" text DEFAULT '' NOT NULL,
	"recorded_date" timestamp with time zone,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"meta_title" text DEFAULT '' NOT NULL,
	"meta_description" text DEFAULT '' NOT NULL,
	"og_image" text DEFAULT '' NOT NULL,
	"no_index" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "speeches_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "teachers" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_en" text DEFAULT '' NOT NULL,
	"name_ur" text DEFAULT '' NOT NULL,
	"name_hi" text DEFAULT '' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ur" text DEFAULT '' NOT NULL,
	"title_hi" text DEFAULT '' NOT NULL,
	"institution_en" text DEFAULT '' NOT NULL,
	"institution_ur" text DEFAULT '' NOT NULL,
	"institution_hi" text DEFAULT '' NOT NULL,
	"location_en" text DEFAULT '' NOT NULL,
	"location_ur" text DEFAULT '' NOT NULL,
	"location_hi" text DEFAULT '' NOT NULL,
	"bio_en" text DEFAULT '' NOT NULL,
	"bio_ur" text DEFAULT '' NOT NULL,
	"bio_hi" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "teachers_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_admin_user_id_admin_users_id_fk" FOREIGN KEY ("admin_user_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_sessions" ADD CONSTRAINT "admin_sessions_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_id_admin_users_id_fk" FOREIGN KEY ("uploaded_by_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;