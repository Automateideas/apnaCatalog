ALTER TABLE "items" ADD COLUMN "clearance_price" integer;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "video_url" text;--> statement-breakpoint
CREATE INDEX "items_clearance_idx" ON "items" USING btree ("updated_at" DESC NULLS LAST) WHERE "items"."clearance_price" IS NOT NULL;