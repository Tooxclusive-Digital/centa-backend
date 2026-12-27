ALTER TABLE "payroll_bonuses" ADD COLUMN "carry_over" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "payroll" ADD COLUMN "bonus_items" jsonb DEFAULT '[]'::jsonb;--> statement-breakpoint
-- Bonuses from before this stay in their own month, so no old one is paid late.
UPDATE "payroll_bonuses" SET "carry_over" = false;--> statement-breakpoint
-- Note which bonuses past runs paid, where the amounts agree.
UPDATE "payroll" p SET "bonus_items" = x.items
FROM (
  SELECT r.id, sum(b.amount) AS total,
         jsonb_agg(jsonb_build_object('id', b.id, 'type', b.bonus_type, 'amount', b.amount::text)) AS items
  FROM "payroll" r
  JOIN "payroll_bonuses" b ON b.employee_id = r.employee_id
    AND b.status = 'active'
    AND to_char(b.effective_date, 'YYYY-MM') = r.payroll_month
  WHERE coalesce(r.is_off_cycle, false) = false AND r.bonuses > 0
  GROUP BY r.id
) x
WHERE x.id = p.id AND x.total = p.bonuses;
