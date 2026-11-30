ALTER TABLE "shops" ADD COLUMN "invite_items_given_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shops" ADD COLUMN "bonus_items" integer DEFAULT 0 NOT NULL;