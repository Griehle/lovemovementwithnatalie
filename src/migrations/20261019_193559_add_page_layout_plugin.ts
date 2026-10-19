import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_video_title_position" AS ENUM('above', 'below');
  CREATE TYPE "public"."enum_pages_blocks_video_aspect_ratio" AS ENUM('16/9', '4/3', '1/1', '9/16');
  CREATE TYPE "public"."enum_pages_blocks_video_size" AS ENUM('small', 'medium', 'large', 'full');
  CREATE TYPE "public"."enum_pages_blocks_video_align" AS ENUM('left', 'center', 'right');
  CREATE TYPE "public"."enum_pages_blocks_button_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_pages_blocks_button_link_appearance" AS ENUM('default', 'outline');
  CREATE TYPE "public"."enum_pages_blocks_button_size" AS ENUM('sm', 'default', 'lg');
  CREATE TYPE "public"."enum_pages_blocks_button_align" AS ENUM('left', 'center', 'right');
  CREATE TYPE "public"."enum_pages_blocks_content_row_columns_size" AS ENUM('oneSixth', 'oneQuarter', 'oneThird', 'half', 'twoThirds', 'threeQuarters', 'fiveSixths', 'full');
  CREATE TYPE "public"."enum_pages_blocks_content_row_columns_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_pages_blocks_content_row_columns_link_appearance" AS ENUM('default', 'outline');
  CREATE TYPE "public"."enum__pages_v_blocks_video_title_position" AS ENUM('above', 'below');
  CREATE TYPE "public"."enum__pages_v_blocks_video_aspect_ratio" AS ENUM('16/9', '4/3', '1/1', '9/16');
  CREATE TYPE "public"."enum__pages_v_blocks_video_size" AS ENUM('small', 'medium', 'large', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_video_align" AS ENUM('left', 'center', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_button_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_button_link_appearance" AS ENUM('default', 'outline');
  CREATE TYPE "public"."enum__pages_v_blocks_button_size" AS ENUM('sm', 'default', 'lg');
  CREATE TYPE "public"."enum__pages_v_blocks_button_align" AS ENUM('left', 'center', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_content_row_columns_size" AS ENUM('oneSixth', 'oneQuarter', 'oneThird', 'half', 'twoThirds', 'threeQuarters', 'fiveSixths', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_content_row_columns_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_content_row_columns_link_appearance" AS ENUM('default', 'outline');
  CREATE TYPE "public"."enum_sliders_slides_link_type" AS ENUM('reference', 'custom');
  ALTER TYPE "public"."enum_pages_blocks_content_columns_size" ADD VALUE 'oneSixth' BEFORE 'oneThird';
  ALTER TYPE "public"."enum_pages_blocks_content_columns_size" ADD VALUE 'oneQuarter' BEFORE 'oneThird';
  ALTER TYPE "public"."enum_pages_blocks_content_columns_size" ADD VALUE 'threeQuarters' BEFORE 'full';
  ALTER TYPE "public"."enum_pages_blocks_content_columns_size" ADD VALUE 'fiveSixths' BEFORE 'full';
  ALTER TYPE "public"."enum__pages_v_blocks_content_columns_size" ADD VALUE 'oneSixth' BEFORE 'oneThird';
  ALTER TYPE "public"."enum__pages_v_blocks_content_columns_size" ADD VALUE 'oneQuarter' BEFORE 'oneThird';
  ALTER TYPE "public"."enum__pages_v_blocks_content_columns_size" ADD VALUE 'threeQuarters' BEFORE 'full';
  ALTER TYPE "public"."enum__pages_v_blocks_content_columns_size" ADD VALUE 'fiveSixths' BEFORE 'full';
  CREATE TABLE "pages_blocks_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"slider_id" integer,
  	"autoplay" boolean DEFAULT true,
  	"interval_seconds" numeric DEFAULT 6,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_flipbook" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"flipbook_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"title" varchar,
  	"show_title" boolean DEFAULT false,
  	"title_position" "enum_pages_blocks_video_title_position" DEFAULT 'above',
  	"aspect_ratio" "enum_pages_blocks_video_aspect_ratio" DEFAULT '16/9',
  	"size" "enum_pages_blocks_video_size" DEFAULT 'full',
  	"align" "enum_pages_blocks_video_align" DEFAULT 'center',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_html" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"html" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_button" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_pages_blocks_button_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_appearance" "enum_pages_blocks_button_link_appearance" DEFAULT 'default',
  	"size" "enum_pages_blocks_button_size" DEFAULT 'default',
  	"align" "enum_pages_blocks_button_align" DEFAULT 'left',
  	"full_width" boolean,
  	"background_color" varchar,
  	"text_color" varchar,
  	"font_size" numeric,
  	"padding_y" numeric,
  	"padding_x" numeric,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_content_row_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"size" "enum_pages_blocks_content_row_columns_size" DEFAULT 'oneThird',
  	"rich_text" jsonb,
  	"enable_link" boolean,
  	"link_type" "enum_pages_blocks_content_row_columns_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_appearance" "enum_pages_blocks_content_row_columns_link_appearance" DEFAULT 'default'
  );
  
  CREATE TABLE "pages_blocks_content_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"slider_id" integer,
  	"autoplay" boolean DEFAULT true,
  	"interval_seconds" numeric DEFAULT 6,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_flipbook" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"flipbook_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"title" varchar,
  	"show_title" boolean DEFAULT false,
  	"title_position" "enum__pages_v_blocks_video_title_position" DEFAULT 'above',
  	"aspect_ratio" "enum__pages_v_blocks_video_aspect_ratio" DEFAULT '16/9',
  	"size" "enum__pages_v_blocks_video_size" DEFAULT 'full',
  	"align" "enum__pages_v_blocks_video_align" DEFAULT 'center',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_html" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"html" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_button" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__pages_v_blocks_button_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_appearance" "enum__pages_v_blocks_button_link_appearance" DEFAULT 'default',
  	"size" "enum__pages_v_blocks_button_size" DEFAULT 'default',
  	"align" "enum__pages_v_blocks_button_align" DEFAULT 'left',
  	"full_width" boolean,
  	"background_color" varchar,
  	"text_color" varchar,
  	"font_size" numeric,
  	"padding_y" numeric,
  	"padding_x" numeric,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_content_row_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"size" "enum__pages_v_blocks_content_row_columns_size" DEFAULT 'oneThird',
  	"rich_text" jsonb,
  	"enable_link" boolean,
  	"link_type" "enum__pages_v_blocks_content_row_columns_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_appearance" "enum__pages_v_blocks_content_row_columns_link_appearance" DEFAULT 'default',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_content_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "sliders_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"heading" varchar,
  	"caption" varchar,
  	"link_type" "enum_sliders_slides_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "sliders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "sliders_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer
  );
  
  CREATE TABLE "flipbooks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "pages_blocks_content_columns" DROP CONSTRAINT "pages_blocks_content_columns_image_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_content_columns" DROP CONSTRAINT "_pages_v_blocks_content_columns_image_id_media_id_fk";
  
  DROP INDEX "pages_blocks_content_columns_image_idx";
  DROP INDEX "_pages_v_blocks_content_columns_image_idx";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "sliders_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "flipbooks_id" integer;
  ALTER TABLE "pages_blocks_slider" ADD CONSTRAINT "pages_blocks_slider_slider_id_sliders_id_fk" FOREIGN KEY ("slider_id") REFERENCES "public"."sliders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_slider" ADD CONSTRAINT "pages_blocks_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_flipbook" ADD CONSTRAINT "pages_blocks_flipbook_flipbook_id_flipbooks_id_fk" FOREIGN KEY ("flipbook_id") REFERENCES "public"."flipbooks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_flipbook" ADD CONSTRAINT "pages_blocks_flipbook_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_html" ADD CONSTRAINT "pages_blocks_html_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_button" ADD CONSTRAINT "pages_blocks_button_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_content_row_columns" ADD CONSTRAINT "pages_blocks_content_row_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_content_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_content_row" ADD CONSTRAINT "pages_blocks_content_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_slider" ADD CONSTRAINT "_pages_v_blocks_slider_slider_id_sliders_id_fk" FOREIGN KEY ("slider_id") REFERENCES "public"."sliders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_slider" ADD CONSTRAINT "_pages_v_blocks_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_flipbook" ADD CONSTRAINT "_pages_v_blocks_flipbook_flipbook_id_flipbooks_id_fk" FOREIGN KEY ("flipbook_id") REFERENCES "public"."flipbooks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_flipbook" ADD CONSTRAINT "_pages_v_blocks_flipbook_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_html" ADD CONSTRAINT "_pages_v_blocks_html_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_button" ADD CONSTRAINT "_pages_v_blocks_button_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_row_columns" ADD CONSTRAINT "_pages_v_blocks_content_row_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_content_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_row" ADD CONSTRAINT "_pages_v_blocks_content_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sliders_slides" ADD CONSTRAINT "sliders_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sliders_slides" ADD CONSTRAINT "sliders_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sliders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sliders_rels" ADD CONSTRAINT "sliders_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."sliders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sliders_rels" ADD CONSTRAINT "sliders_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sliders_rels" ADD CONSTRAINT "sliders_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_slider_order_idx" ON "pages_blocks_slider" USING btree ("_order");
  CREATE INDEX "pages_blocks_slider_parent_id_idx" ON "pages_blocks_slider" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_slider_path_idx" ON "pages_blocks_slider" USING btree ("_path");
  CREATE INDEX "pages_blocks_slider_slider_idx" ON "pages_blocks_slider" USING btree ("slider_id");
  CREATE INDEX "pages_blocks_flipbook_order_idx" ON "pages_blocks_flipbook" USING btree ("_order");
  CREATE INDEX "pages_blocks_flipbook_parent_id_idx" ON "pages_blocks_flipbook" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_flipbook_path_idx" ON "pages_blocks_flipbook" USING btree ("_path");
  CREATE INDEX "pages_blocks_flipbook_flipbook_idx" ON "pages_blocks_flipbook" USING btree ("flipbook_id");
  CREATE INDEX "pages_blocks_video_order_idx" ON "pages_blocks_video" USING btree ("_order");
  CREATE INDEX "pages_blocks_video_parent_id_idx" ON "pages_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_video_path_idx" ON "pages_blocks_video" USING btree ("_path");
  CREATE INDEX "pages_blocks_html_order_idx" ON "pages_blocks_html" USING btree ("_order");
  CREATE INDEX "pages_blocks_html_parent_id_idx" ON "pages_blocks_html" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_html_path_idx" ON "pages_blocks_html" USING btree ("_path");
  CREATE INDEX "pages_blocks_button_order_idx" ON "pages_blocks_button" USING btree ("_order");
  CREATE INDEX "pages_blocks_button_parent_id_idx" ON "pages_blocks_button" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_button_path_idx" ON "pages_blocks_button" USING btree ("_path");
  CREATE INDEX "pages_blocks_content_row_columns_order_idx" ON "pages_blocks_content_row_columns" USING btree ("_order");
  CREATE INDEX "pages_blocks_content_row_columns_parent_id_idx" ON "pages_blocks_content_row_columns" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_content_row_order_idx" ON "pages_blocks_content_row" USING btree ("_order");
  CREATE INDEX "pages_blocks_content_row_parent_id_idx" ON "pages_blocks_content_row" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_content_row_path_idx" ON "pages_blocks_content_row" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_slider_order_idx" ON "_pages_v_blocks_slider" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_slider_parent_id_idx" ON "_pages_v_blocks_slider" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_slider_path_idx" ON "_pages_v_blocks_slider" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_slider_slider_idx" ON "_pages_v_blocks_slider" USING btree ("slider_id");
  CREATE INDEX "_pages_v_blocks_flipbook_order_idx" ON "_pages_v_blocks_flipbook" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_flipbook_parent_id_idx" ON "_pages_v_blocks_flipbook" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_flipbook_path_idx" ON "_pages_v_blocks_flipbook" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_flipbook_flipbook_idx" ON "_pages_v_blocks_flipbook" USING btree ("flipbook_id");
  CREATE INDEX "_pages_v_blocks_video_order_idx" ON "_pages_v_blocks_video" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_video_parent_id_idx" ON "_pages_v_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_video_path_idx" ON "_pages_v_blocks_video" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_html_order_idx" ON "_pages_v_blocks_html" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_html_parent_id_idx" ON "_pages_v_blocks_html" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_html_path_idx" ON "_pages_v_blocks_html" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_button_order_idx" ON "_pages_v_blocks_button" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_button_parent_id_idx" ON "_pages_v_blocks_button" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_button_path_idx" ON "_pages_v_blocks_button" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_content_row_columns_order_idx" ON "_pages_v_blocks_content_row_columns" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_content_row_columns_parent_id_idx" ON "_pages_v_blocks_content_row_columns" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_content_row_order_idx" ON "_pages_v_blocks_content_row" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_content_row_parent_id_idx" ON "_pages_v_blocks_content_row" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_content_row_path_idx" ON "_pages_v_blocks_content_row" USING btree ("_path");
  CREATE INDEX "sliders_slides_order_idx" ON "sliders_slides" USING btree ("_order");
  CREATE INDEX "sliders_slides_parent_id_idx" ON "sliders_slides" USING btree ("_parent_id");
  CREATE INDEX "sliders_slides_image_idx" ON "sliders_slides" USING btree ("image_id");
  CREATE INDEX "sliders_updated_at_idx" ON "sliders" USING btree ("updated_at");
  CREATE INDEX "sliders_created_at_idx" ON "sliders" USING btree ("created_at");
  CREATE INDEX "sliders_rels_order_idx" ON "sliders_rels" USING btree ("order");
  CREATE INDEX "sliders_rels_parent_idx" ON "sliders_rels" USING btree ("parent_id");
  CREATE INDEX "sliders_rels_path_idx" ON "sliders_rels" USING btree ("path");
  CREATE INDEX "sliders_rels_pages_id_idx" ON "sliders_rels" USING btree ("pages_id");
  CREATE INDEX "sliders_rels_posts_id_idx" ON "sliders_rels" USING btree ("posts_id");
  CREATE INDEX "flipbooks_updated_at_idx" ON "flipbooks" USING btree ("updated_at");
  CREATE INDEX "flipbooks_created_at_idx" ON "flipbooks" USING btree ("created_at");
  CREATE UNIQUE INDEX "flipbooks_filename_idx" ON "flipbooks" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sliders_fk" FOREIGN KEY ("sliders_id") REFERENCES "public"."sliders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_flipbooks_fk" FOREIGN KEY ("flipbooks_id") REFERENCES "public"."flipbooks"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_sliders_id_idx" ON "payload_locked_documents_rels" USING btree ("sliders_id");
  CREATE INDEX "payload_locked_documents_rels_flipbooks_id_idx" ON "payload_locked_documents_rels" USING btree ("flipbooks_id");
  ALTER TABLE "pages_blocks_content_columns" DROP COLUMN "image_id";
  ALTER TABLE "_pages_v_blocks_content_columns" DROP COLUMN "image_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_slider" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_flipbook" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_html" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_button" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_content_row_columns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_content_row" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_slider" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_flipbook" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_html" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_button" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_content_row_columns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_content_row" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sliders_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sliders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sliders_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "flipbooks" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_slider" CASCADE;
  DROP TABLE "pages_blocks_flipbook" CASCADE;
  DROP TABLE "pages_blocks_video" CASCADE;
  DROP TABLE "pages_blocks_html" CASCADE;
  DROP TABLE "pages_blocks_button" CASCADE;
  DROP TABLE "pages_blocks_content_row_columns" CASCADE;
  DROP TABLE "pages_blocks_content_row" CASCADE;
  DROP TABLE "_pages_v_blocks_slider" CASCADE;
  DROP TABLE "_pages_v_blocks_flipbook" CASCADE;
  DROP TABLE "_pages_v_blocks_video" CASCADE;
  DROP TABLE "_pages_v_blocks_html" CASCADE;
  DROP TABLE "_pages_v_blocks_button" CASCADE;
  DROP TABLE "_pages_v_blocks_content_row_columns" CASCADE;
  DROP TABLE "_pages_v_blocks_content_row" CASCADE;
  DROP TABLE "sliders_slides" CASCADE;
  DROP TABLE "sliders" CASCADE;
  DROP TABLE "sliders_rels" CASCADE;
  DROP TABLE "flipbooks" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_sliders_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_flipbooks_fk";
  
  ALTER TABLE "pages_blocks_content_columns" ALTER COLUMN "size" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_content_columns" ALTER COLUMN "size" SET DEFAULT 'oneThird'::text;
  DROP TYPE "public"."enum_pages_blocks_content_columns_size";
  CREATE TYPE "public"."enum_pages_blocks_content_columns_size" AS ENUM('oneThird', 'half', 'twoThirds', 'full');
  ALTER TABLE "pages_blocks_content_columns" ALTER COLUMN "size" SET DEFAULT 'oneThird'::"public"."enum_pages_blocks_content_columns_size";
  ALTER TABLE "pages_blocks_content_columns" ALTER COLUMN "size" SET DATA TYPE "public"."enum_pages_blocks_content_columns_size" USING "size"::"public"."enum_pages_blocks_content_columns_size";
  ALTER TABLE "_pages_v_blocks_content_columns" ALTER COLUMN "size" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_content_columns" ALTER COLUMN "size" SET DEFAULT 'oneThird'::text;
  DROP TYPE "public"."enum__pages_v_blocks_content_columns_size";
  CREATE TYPE "public"."enum__pages_v_blocks_content_columns_size" AS ENUM('oneThird', 'half', 'twoThirds', 'full');
  ALTER TABLE "_pages_v_blocks_content_columns" ALTER COLUMN "size" SET DEFAULT 'oneThird'::"public"."enum__pages_v_blocks_content_columns_size";
  ALTER TABLE "_pages_v_blocks_content_columns" ALTER COLUMN "size" SET DATA TYPE "public"."enum__pages_v_blocks_content_columns_size" USING "size"::"public"."enum__pages_v_blocks_content_columns_size";
  DROP INDEX "payload_locked_documents_rels_sliders_id_idx";
  DROP INDEX "payload_locked_documents_rels_flipbooks_id_idx";
  ALTER TABLE "pages_blocks_content_columns" ADD COLUMN "image_id" integer;
  ALTER TABLE "_pages_v_blocks_content_columns" ADD COLUMN "image_id" integer;
  ALTER TABLE "pages_blocks_content_columns" ADD CONSTRAINT "pages_blocks_content_columns_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_columns" ADD CONSTRAINT "_pages_v_blocks_content_columns_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_content_columns_image_idx" ON "pages_blocks_content_columns" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_content_columns_image_idx" ON "_pages_v_blocks_content_columns" USING btree ("image_id");
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "sliders_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "flipbooks_id";
  DROP TYPE "public"."enum_pages_blocks_video_title_position";
  DROP TYPE "public"."enum_pages_blocks_video_aspect_ratio";
  DROP TYPE "public"."enum_pages_blocks_video_size";
  DROP TYPE "public"."enum_pages_blocks_video_align";
  DROP TYPE "public"."enum_pages_blocks_button_link_type";
  DROP TYPE "public"."enum_pages_blocks_button_link_appearance";
  DROP TYPE "public"."enum_pages_blocks_button_size";
  DROP TYPE "public"."enum_pages_blocks_button_align";
  DROP TYPE "public"."enum_pages_blocks_content_row_columns_size";
  DROP TYPE "public"."enum_pages_blocks_content_row_columns_link_type";
  DROP TYPE "public"."enum_pages_blocks_content_row_columns_link_appearance";
  DROP TYPE "public"."enum__pages_v_blocks_video_title_position";
  DROP TYPE "public"."enum__pages_v_blocks_video_aspect_ratio";
  DROP TYPE "public"."enum__pages_v_blocks_video_size";
  DROP TYPE "public"."enum__pages_v_blocks_video_align";
  DROP TYPE "public"."enum__pages_v_blocks_button_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_button_link_appearance";
  DROP TYPE "public"."enum__pages_v_blocks_button_size";
  DROP TYPE "public"."enum__pages_v_blocks_button_align";
  DROP TYPE "public"."enum__pages_v_blocks_content_row_columns_size";
  DROP TYPE "public"."enum__pages_v_blocks_content_row_columns_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_content_row_columns_link_appearance";
  DROP TYPE "public"."enum_sliders_slides_link_type";`)
}
