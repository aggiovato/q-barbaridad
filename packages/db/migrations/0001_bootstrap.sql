-- The shop's single settings row and the online order counter. Codes start at QB_0001AA:
-- the API bumps the counter before writing it, so it starts at 0 (FIRST_ORDER_SEQUENCE − 1).
INSERT INTO `settings` (`id`) VALUES (1);
--> statement-breakpoint
INSERT INTO `counters` (`name`, `value`) VALUES ('order', 0);
