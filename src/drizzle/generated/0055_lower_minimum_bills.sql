-- Lower minimum monthly bills: Growth from ₦35,000 to ₦20,000, and Pro from
-- ₦60,000 to ₦40,000. The price per person stays the same. A minimum that
-- has already been changed by hand is left alone.
UPDATE "subscription_plans" SET "minimum_monthly_ngn" = 20000, "updated_at" = now()
WHERE "key" = 'growth' AND "minimum_monthly_ngn" = 35000;--> statement-breakpoint
UPDATE "subscription_plans" SET "minimum_monthly_ngn" = 40000, "updated_at" = now()
WHERE "key" = 'pro' AND "minimum_monthly_ngn" = 60000;
