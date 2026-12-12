ALTER TABLE `products` ADD `offer_percent` integer;--> statement-breakpoint
ALTER TABLE `products` ADD `offer_active` integer DEFAULT false NOT NULL;--> statement-breakpoint
-- Offers were prices; they become a percent off. An existing offer price turns into the whole
-- percent it stood for (1 to 90) and stays on; its price is left as it was until the next edit.
UPDATE `products` SET
  `offer_percent` = MIN(90, MAX(1, CAST(ROUND(100.0 * (`price_cents` - `offer_price_cents`) / `price_cents`) AS INTEGER))),
  `offer_active` = 1
WHERE `offer_price_cents` IS NOT NULL AND `price_cents` > 0 AND `offer_price_cents` < `price_cents`;
