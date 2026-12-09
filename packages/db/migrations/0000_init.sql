CREATE TABLE `auth_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `auth_attempts_key_at` ON `auth_attempts` (`key`,`at`);--> statement-breakpoint
CREATE TABLE `cash_counts` (
	`id` text PRIMARY KEY NOT NULL,
	`business_day` integer NOT NULL,
	`counted_cents` integer NOT NULL,
	`expected_cents` integer NOT NULL,
	`note` text,
	`at` integer NOT NULL,
	`by_user` text NOT NULL,
	FOREIGN KEY (`business_day`) REFERENCES `cash_sessions`(`business_day`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "cash_counts_counted" CHECK(counted_cents >= 0)
);
--> statement-breakpoint
CREATE INDEX `cash_counts_day` ON `cash_counts` (`business_day`);--> statement-breakpoint
CREATE TABLE `cash_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`business_day` integer NOT NULL,
	`kind` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`ref_id` text,
	`reason` text,
	`at` integer NOT NULL,
	`by_user` text,
	`device_id` text,
	FOREIGN KEY (`business_day`) REFERENCES `cash_sessions`(`business_day`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "cash_movements_kind" CHECK(kind IN ('sale', 'void', 'purchase', 'withdrawal', 'deposit', 'correction')),
	CONSTRAINT "cash_movements_amount" CHECK(amount_cents <> 0),
	CONSTRAINT "cash_movements_reason" CHECK(kind NOT IN ('withdrawal', 'correction') OR coalesce(length(trim(reason)), 0) > 0)
);
--> statement-breakpoint
CREATE INDEX `cash_movements_day` ON `cash_movements` (`business_day`);--> statement-breakpoint
CREATE TABLE `cash_sessions` (
	`business_day` integer PRIMARY KEY NOT NULL,
	`opening_balance_cents` integer NOT NULL,
	`opened_at` integer NOT NULL,
	`closed_at` integer,
	`closed_by` text,
	FOREIGN KEY (`closed_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`sort` integer DEFAULT 0 NOT NULL,
	`online` integer DEFAULT true NOT NULL,
	`rev` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `change_log` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`entity` text NOT NULL,
	`entity_id` text NOT NULL,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `change_log_entity` ON `change_log` (`entity`,`entity_id`);--> statement-breakpoint
CREATE TABLE `counters` (
	`name` text PRIMARY KEY NOT NULL,
	`value` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `customer_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`seq` integer NOT NULL,
	`lookup_secret` text NOT NULL,
	`status` text DEFAULT 'placed' NOT NULL,
	`hold` text NOT NULL,
	`fulfilment` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_phone` text NOT NULL,
	`delivery_address` text,
	`note` text,
	`goods_cents` integer NOT NULL,
	`hold_fee_cents` integer DEFAULT 0 NOT NULL,
	`delivery_fee_cents` integer DEFAULT 0 NOT NULL,
	`total_cents` integer NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`sale_id` text,
	`rev` integer DEFAULT 0 NOT NULL,
	CONSTRAINT "customer_orders_status" CHECK(status IN ('placed', 'ready', 'out_for_delivery', 'picked_up', 'delivered', 'cancelled', 'expired')),
	CONSTRAINT "customer_orders_hold" CHECK(hold IN ('standard', 'full_day')),
	CONSTRAINT "customer_orders_fulfilment" CHECK(fulfilment IN ('pickup', 'delivery')),
	CONSTRAINT "customer_orders_address" CHECK(fulfilment = 'pickup' OR coalesce(length(trim(delivery_address)), 0) > 0),
	CONSTRAINT "customer_orders_total" CHECK(total_cents = goods_cents + hold_fee_cents + delivery_fee_cents)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `customer_orders_code` ON `customer_orders` (`code`);--> statement-breakpoint
CREATE UNIQUE INDEX `customer_orders_seq` ON `customer_orders` (`seq`);--> statement-breakpoint
CREATE INDEX `customer_orders_status_expires` ON `customer_orders` (`status`,`expires_at`);--> statement-breakpoint
CREATE INDEX `customer_orders_phone` ON `customer_orders` (`customer_phone`);--> statement-breakpoint
CREATE TABLE `devices` (
	`id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`first_seen_at` integer NOT NULL,
	`last_sync_at` integer
);
--> statement-breakpoint
CREATE TABLE `order_lines` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`product_id` text NOT NULL,
	`name_snapshot` text NOT NULL,
	`qty_milli` integer NOT NULL,
	`unit_price_cents` integer NOT NULL,
	`amount_cents` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `customer_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "order_lines_qty" CHECK(qty_milli > 0)
);
--> statement-breakpoint
CREATE INDEX `order_lines_order` ON `order_lines` (`order_id`);--> statement-breakpoint
CREATE TABLE `price_changes` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`average_cost_cents` integer NOT NULL,
	`last_cost_cents` integer NOT NULL,
	`price_cents` integer NOT NULL,
	`reason` text NOT NULL,
	`ref_id` text,
	`effective_at` integer NOT NULL,
	`by_user` text NOT NULL,
	`device_id` text NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "price_changes_reason" CHECK(reason IN ('edit', 'purchase'))
);
--> statement-breakpoint
CREATE INDEX `price_changes_product_at` ON `price_changes` (`product_id`,`effective_at`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`sku` text,
	`category_id` text,
	`unit` text NOT NULL,
	`description` text,
	`image_key` text,
	`art_key` text,
	`lifecycle` text DEFAULT 'active' NOT NULL,
	`online` integer DEFAULT true NOT NULL,
	`average_cost_cents` integer NOT NULL,
	`last_cost_cents` integer NOT NULL,
	`price_cents` integer NOT NULL,
	`offer_price_cents` integer,
	`stock_on_hand_milli` integer DEFAULT 0 NOT NULL,
	`reserved_milli` integer DEFAULT 0 NOT NULL,
	`rev` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "products_unit" CHECK(unit IN ('u', 'lb', 'kg', 'l')),
	CONSTRAINT "products_lifecycle" CHECK(lifecycle IN ('active', 'paused', 'retired')),
	CONSTRAINT "products_money" CHECK(average_cost_cents >= 0 AND last_cost_cents >= 0 AND price_cents >= 0 AND (offer_price_cents IS NULL OR offer_price_cents >= 0)),
	CONSTRAINT "products_reserved" CHECK(reserved_milli >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `products_slug` ON `products` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `products_sku` ON `products` (`sku`);--> statement-breakpoint
CREATE INDEX `products_category` ON `products` (`category_id`);--> statement-breakpoint
CREATE TABLE `purchase_lines` (
	`id` text PRIMARY KEY NOT NULL,
	`purchase_id` text NOT NULL,
	`product_id` text NOT NULL,
	`name_snapshot` text NOT NULL,
	`qty_milli` integer NOT NULL,
	`unit_cost_cents` integer NOT NULL,
	`amount_cents` integer NOT NULL,
	FOREIGN KEY (`purchase_id`) REFERENCES `purchases`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "purchase_lines_qty" CHECK(qty_milli > 0),
	CONSTRAINT "purchase_lines_cost" CHECK(unit_cost_cents >= 0)
);
--> statement-breakpoint
CREATE INDEX `purchase_lines_purchase` ON `purchase_lines` (`purchase_id`);--> statement-breakpoint
CREATE TABLE `purchases` (
	`id` text PRIMARY KEY NOT NULL,
	`purchased_at` integer NOT NULL,
	`supplier` text,
	`paid_from` text NOT NULL,
	`total_cents` integer NOT NULL,
	`note` text,
	`by_user` text NOT NULL,
	`device_id` text NOT NULL,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "purchases_paid_from" CHECK(paid_from IN ('till', 'outside'))
);
--> statement-breakpoint
CREATE INDEX `purchases_at` ON `purchases` (`purchased_at`);--> statement-breakpoint
CREATE TABLE `sale_lines` (
	`id` text PRIMARY KEY NOT NULL,
	`sale_id` text NOT NULL,
	`product_id` text NOT NULL,
	`name_snapshot` text NOT NULL,
	`unit` text NOT NULL,
	`qty_milli` integer NOT NULL,
	`unit_price_cents` integer NOT NULL,
	`unit_cost_cents` integer NOT NULL,
	`amount_cents` integer NOT NULL,
	`cost_cents` integer NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sale_lines_qty" CHECK(qty_milli > 0)
);
--> statement-breakpoint
CREATE INDEX `sale_lines_sale` ON `sale_lines` (`sale_id`);--> statement-breakpoint
CREATE INDEX `sale_lines_product` ON `sale_lines` (`product_id`);--> statement-breakpoint
CREATE TABLE `sale_voids` (
	`id` text PRIMARY KEY NOT NULL,
	`sale_id` text NOT NULL,
	`reason` text NOT NULL,
	`at` integer NOT NULL,
	`by_user` text NOT NULL,
	`device_id` text NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sale_voids_reason" CHECK(coalesce(length(trim(reason)), 0) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sale_voids_sale` ON `sale_voids` (`sale_id`);--> statement-breakpoint
CREATE TABLE `sales` (
	`id` text PRIMARY KEY NOT NULL,
	`sold_at` integer NOT NULL,
	`business_day` integer NOT NULL,
	`total_cents` integer NOT NULL,
	`cost_cents` integer NOT NULL,
	`method` text DEFAULT 'cash' NOT NULL,
	`order_id` text,
	`by_user` text NOT NULL,
	`device_id` text NOT NULL,
	FOREIGN KEY (`business_day`) REFERENCES `cash_sessions`(`business_day`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`order_id`) REFERENCES `customer_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sales_method" CHECK(method IN ('cash'))
);
--> statement-breakpoint
CREATE INDEX `sales_day` ON `sales` (`business_day`);--> statement-breakpoint
CREATE UNIQUE INDEX `sales_order` ON `sales` (`order_id`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`token_hash` text NOT NULL,
	`user_id` text NOT NULL,
	`device_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	`revoked_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_hash` ON `sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `sessions_user` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`shop_name` text DEFAULT 'Q’Barbaridad' NOT NULL,
	`address` text,
	`hours` text,
	`whatsapp` text,
	`time_zone` text DEFAULT 'America/Havana' NOT NULL,
	`min_margin_bp` integer DEFAULT 0 NOT NULL,
	`order_hold_minutes` integer DEFAULT 180 NOT NULL,
	`full_day_fee_cents` integer,
	`delivery_fee_cents` integer,
	`initial_cash_cents` integer DEFAULT 0 NOT NULL,
	`rev` integer DEFAULT 0 NOT NULL,
	CONSTRAINT "settings_single_row" CHECK(id = 1)
);
--> statement-breakpoint
CREATE TABLE `stock_counts` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`counted_milli` integer NOT NULL,
	`at` integer NOT NULL,
	`note` text,
	`by_user` text NOT NULL,
	`device_id` text NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "stock_counts_counted" CHECK(counted_milli >= 0)
);
--> statement-breakpoint
CREATE INDEX `stock_counts_product_at` ON `stock_counts` (`product_id`,`at`);--> statement-breakpoint
CREATE TABLE `stock_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`delta_milli` integer NOT NULL,
	`reason` text NOT NULL,
	`ref_id` text,
	`note` text,
	`at` integer NOT NULL,
	`by_user` text,
	`device_id` text,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`by_user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "stock_movements_reason" CHECK(reason IN ('opening', 'purchase', 'sale', 'sale_void', 'waste', 'return')),
	CONSTRAINT "stock_movements_delta" CHECK(delta_milli <> 0)
);
--> statement-breakpoint
CREATE INDEX `stock_movements_product_at` ON `stock_movements` (`product_id`,`at`);--> statement-breakpoint
CREATE TABLE `sync_commands` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`user_id` text NOT NULL,
	`device_id` text NOT NULL,
	`client_at` integer NOT NULL,
	`server_at` integer NOT NULL,
	`status` text NOT NULL,
	`result` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sync_commands_status" CHECK(status IN ('applied', 'rejected'))
);
--> statement-breakpoint
CREATE INDEX `sync_commands_device` ON `sync_commands` (`device_id`,`server_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`display_name` text NOT NULL,
	`role` text NOT NULL,
	`password_hash` text NOT NULL,
	`password_salt` text NOT NULL,
	`iterations` integer NOT NULL,
	`disabled_at` integer,
	`created_at` integer NOT NULL,
	CONSTRAINT "users_role" CHECK(role IN ('owner', 'staff'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username` ON `users` (`username`);