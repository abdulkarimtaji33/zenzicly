/*M!999999\- enable the sandbox mode */ 

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `_migrations` (
  `name` varchar(120) NOT NULL,
  `applied_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `addresses` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `label` varchar(60) NOT NULL DEFAULT 'Home',
  `full_name` varchar(120) NOT NULL,
  `line1` varchar(190) NOT NULL,
  `line2` varchar(190) DEFAULT NULL,
  `city` varchar(100) NOT NULL,
  `region` varchar(100) DEFAULT NULL,
  `postcode` varchar(30) DEFAULT NULL,
  `country` char(2) NOT NULL,
  `phone` varchar(40) DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `articles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(140) NOT NULL,
  `title` varchar(190) NOT NULL,
  `excerpt` varchar(300) DEFAULT NULL,
  `body` mediumtext NOT NULL,
  `tag` varchar(40) DEFAULT NULL,
  `planet` varchar(20) DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'published',
  `published_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `astrologers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `astrologers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `slug` varchar(80) NOT NULL,
  `name` varchar(120) NOT NULL,
  `headline` varchar(190) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `specialties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`specialties`)),
  `languages` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`languages`)),
  `rating` decimal(2,1) NOT NULL DEFAULT 5.0,
  `price_usd` decimal(8,2) NOT NULL,
  `minutes` int(11) NOT NULL DEFAULT 45,
  `timezone` varchar(64) NOT NULL DEFAULT 'UTC',
  `start_hour` int(11) NOT NULL DEFAULT 9,
  `end_hour` int(11) NOT NULL DEFAULT 17,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `audit_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `action` varchar(80) NOT NULL,
  `detail` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`detail`)),
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `birth_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `birth_records` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `name` varchar(120) NOT NULL,
  `birth_local` datetime NOT NULL,
  `timezone` varchar(64) NOT NULL DEFAULT 'UTC',
  `place_name` varchar(190) NOT NULL,
  `latitude` decimal(10,6) NOT NULL,
  `longitude` decimal(10,6) NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `chart_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`chart_json`)),
  `engine_version` varchar(20) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `birth_records_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `astrologer_id` bigint(20) unsigned NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `birth_record_id` bigint(20) unsigned DEFAULT NULL,
  `starts_at` datetime NOT NULL,
  `ends_at` datetime NOT NULL,
  `status` enum('held','confirmed','completed','cancelled') NOT NULL DEFAULT 'held',
  `hold_until` datetime DEFAULT NULL,
  `video_link` varchar(255) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_slot` (`astrologer_id`,`starts_at`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`astrologer_id`) REFERENCES `astrologers` (`id`),
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `certificates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `certificates` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `code` char(12) NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `course_id` bigint(20) unsigned NOT NULL,
  `issued_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  UNIQUE KEY `user_id` (`user_id`,`course_id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `certificates_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `certificates_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cities` (
  `id` int(10) unsigned NOT NULL,
  `name` varchar(190) NOT NULL,
  `state_name` varchar(190) DEFAULT NULL,
  `country_name` varchar(190) NOT NULL,
  `country_code` char(2) NOT NULL,
  `latitude` decimal(10,6) NOT NULL,
  `longitude` decimal(10,6) NOT NULL,
  `timezone` varchar(64) DEFAULT NULL,
  `population` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_pop` (`population`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(120) NOT NULL,
  `title` varchar(190) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `science` varchar(30) NOT NULL,
  `level` varchar(20) NOT NULL DEFAULT 'beginner',
  `constellation` varchar(40) NOT NULL DEFAULT 'orion',
  `description` text DEFAULT NULL,
  `outcomes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`outcomes`)),
  `price_usd` decimal(10,2) NOT NULL DEFAULT 0.00,
  `instructor` varchar(120) DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'published',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `course_id` bigint(20) unsigned NOT NULL,
  `source` varchar(20) NOT NULL DEFAULT 'purchase',
  `started_at` datetime NOT NULL DEFAULT current_timestamp(),
  `completed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`course_id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `gem_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `gem_types` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(80) NOT NULL,
  `name` varchar(80) NOT NULL,
  `sanskrit_name` varchar(80) NOT NULL,
  `planet` varchar(20) NOT NULL,
  `substitute` varchar(120) DEFAULT NULL,
  `color_hex` char(7) NOT NULL DEFAULT '#cccccc',
  `hardness` varchar(20) DEFAULT NULL,
  `refractive_index` decimal(4,2) DEFAULT NULL,
  `finger` varchar(30) DEFAULT NULL,
  `metal` varchar(30) DEFAULT NULL,
  `weekday` varchar(20) DEFAULT NULL,
  `mantra` varchar(190) DEFAULT NULL,
  `min_carat_per_10kg` decimal(4,2) NOT NULL DEFAULT 0.50,
  `story` text DEFAULT NULL,
  `care` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `gems`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `gems` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `gem_type_id` int(10) unsigned NOT NULL,
  `sku` varchar(40) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `title` varchar(190) NOT NULL,
  `carat` decimal(6,2) NOT NULL,
  `dim_mm` varchar(30) DEFAULT NULL,
  `cut` varchar(30) NOT NULL DEFAULT 'oval',
  `color_grade` varchar(60) DEFAULT NULL,
  `clarity` varchar(40) DEFAULT NULL,
  `origin` varchar(80) DEFAULT NULL,
  `treatment` enum('none','heated','oiled','filled','irradiated','diffused') NOT NULL DEFAULT 'none',
  `lab` varchar(80) DEFAULT NULL,
  `certificate_no` varchar(60) DEFAULT NULL,
  `price_usd` decimal(10,2) NOT NULL,
  `hex_color` char(7) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` enum('draft','available','reserved','sold','archived') NOT NULL DEFAULT 'available',
  `reserved_until` datetime DEFAULT NULL,
  `reserved_by` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  UNIQUE KEY `slug` (`slug`),
  KEY `status` (`status`),
  KEY `gem_type_id` (`gem_type_id`),
  CONSTRAINT `gems_ibfk_1` FOREIGN KEY (`gem_type_id`) REFERENCES `gem_types` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `lesson_progress`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lesson_progress` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `lesson_id` bigint(20) unsigned NOT NULL,
  `completed_at` datetime DEFAULT NULL,
  `score` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`lesson_id`),
  KEY `lesson_id` (`lesson_id`),
  CONSTRAINT `lesson_progress_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `lesson_progress_ibfk_2` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `lessons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lessons` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `course_id` bigint(20) unsigned NOT NULL,
  `position` int(11) NOT NULL,
  `title` varchar(190) NOT NULL,
  `kind` enum('video','reading','quiz') NOT NULL DEFAULT 'reading',
  `duration_min` int(11) NOT NULL DEFAULT 5,
  `body` text DEFAULT NULL,
  `video_id` varchar(190) DEFAULT NULL,
  `is_preview` tinyint(1) NOT NULL DEFAULT 0,
  `star_x` decimal(5,2) NOT NULL DEFAULT 50.00,
  `star_y` decimal(5,2) NOT NULL DEFAULT 50.00,
  `quiz_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`quiz_json`)),
  PRIMARY KEY (`id`),
  KEY `course_id` (`course_id`,`position`),
  CONSTRAINT `lessons_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `newsletter_subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `newsletter_subscribers` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(190) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `item_type` enum('gem','product','course','booking') NOT NULL,
  `item_id` bigint(20) unsigned NOT NULL,
  `title` varchar(190) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `qty` int(11) NOT NULL DEFAULT 1,
  `ritual_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`ritual_json`)),
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `number` varchar(24) NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `status` enum('pending','paid','processing','shipped','delivered','cancelled','refunded') NOT NULL DEFAULT 'pending',
  `currency` char(3) NOT NULL DEFAULT 'USD',
  `subtotal` decimal(10,2) NOT NULL,
  `shipping` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total` decimal(10,2) NOT NULL,
  `ship_to` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`ship_to`)),
  `tracking` varchar(80) DEFAULT NULL,
  `payment_ref` varchar(120) DEFAULT NULL,
  `payment_mode` varchar(10) NOT NULL DEFAULT 'test',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `paid_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `number` (`number`),
  KEY `user_id` (`user_id`),
  KEY `status` (`status`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(120) NOT NULL,
  `title` varchar(190) NOT NULL,
  `kind` varchar(30) NOT NULL,
  `description` text DEFAULT NULL,
  `price_usd` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `family` char(32) NOT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `user_id` (`user_id`),
  KEY `family` (`family`),
  CONSTRAINT `refresh_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `item_type` varchar(12) NOT NULL,
  `item_id` bigint(20) unsigned NOT NULL,
  `rating` int(11) NOT NULL,
  `body` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tarot_cards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tarot_cards` (
  `id` int(10) unsigned NOT NULL,
  `name` varchar(60) NOT NULL,
  `arcana` varchar(10) NOT NULL,
  `suit` varchar(12) DEFAULT NULL,
  `upright` text NOT NULL,
  `reversed` text NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tarot_draws`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tarot_draws` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `who` varchar(64) NOT NULL,
  `draw_date` date NOT NULL,
  `card_id` int(10) unsigned NOT NULL,
  `is_reversed` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `who` (`who`,`draw_date`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `testimonials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `testimonials` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `who` varchar(80) NOT NULL,
  `place` varchar(80) DEFAULT NULL,
  `quote` text NOT NULL,
  `rating` int(11) NOT NULL DEFAULT 5,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `name` varchar(120) NOT NULL DEFAULT '',
  `role` enum('customer','astrologer','content_editor','shop_manager','admin') NOT NULL DEFAULT 'customer',
  `theme` varchar(10) NOT NULL DEFAULT 'auto',
  `sound_on` tinyint(1) NOT NULL DEFAULT 0,
  `currency` char(3) NOT NULL DEFAULT 'USD',
  `email_verified_at` datetime DEFAULT NULL,
  `failed_logins` int(11) NOT NULL DEFAULT 0,
  `locked_until` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `wishlist_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlist_items` (
  `user_id` bigint(20) unsigned NOT NULL,
  `gem_id` bigint(20) unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`,`gem_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

/*M!999999\- enable the sandbox mode */ 

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

LOCK TABLES `_migrations` WRITE;
/*!40000 ALTER TABLE `_migrations` DISABLE KEYS */;
INSERT INTO `_migrations` (`name`, `applied_at`) VALUES ('001_init.sql','2026-11-28 06:06:18');
/*!40000 ALTER TABLE `_migrations` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `gem_types` WRITE;
/*!40000 ALTER TABLE `gem_types` DISABLE KEYS */;
INSERT INTO `gem_types` (`id`, `slug`, `name`, `sanskrit_name`, `planet`, `substitute`, `color_hex`, `hardness`, `refractive_index`, `finger`, `metal`, `weekday`, `mantra`, `min_carat_per_10kg`, `story`, `care`) VALUES (1,'ruby','Ruby','Manik','Sun',NULL,'#C8102E','9',1.76,'Ring finger','Gold','Sunday','Om Hraam Hreem Hraum Sah Suryaya Namah',0.60,'The ruby is the stone of the Sun: vitality, authority and the courage to be seen. In Jyotish it is worn to strengthen confidence, leadership and the relationship with father figures.','Clean with warm soapy water and a soft brush. Avoid ultrasonic cleaners for fracture-filled stones.'),
(2,'pearl','Pearl','Moti','Moon',NULL,'#EFE9DD','2.5-4.5',1.53,'Little finger','Silver','Monday','Om Shram Shreem Shraum Sah Chandraya Namah',1.00,'Pearl belongs to the Moon and the mind. It is worn to calm restlessness, support sleep and emotional steadiness, and to soften the inner weather.','Pearls are soft and organic. Wipe with a damp cloth after wear and keep away from perfume and acids.'),
(3,'red-coral','Red Coral','Moonga','Mars',NULL,'#D2402F','3.5',1.49,'Ring finger','Copper or gold','Tuesday','Om Kraam Kreem Kraum Sah Bhaumaya Namah',1.00,'Red coral carries the fire of Mars: drive, discipline and protective strength. It is chosen for people who need stamina, decisiveness and courage under pressure.','Coral is soft and porous. Keep away from chemicals and wipe gently with a soft cloth.'),
(4,'emerald','Emerald','Panna','Mercury',NULL,'#1E9E6A','7.5-8',1.58,'Little finger','Gold','Wednesday','Om Braam Breem Braum Sah Budhaya Namah',0.80,'Emerald is the stone of Mercury: intellect, speech and commerce. It is worn by writers, traders and students to sharpen thinking and communication.','Emeralds are often oiled and can be brittle. Never use ultrasonic or steam cleaners; wipe with a damp cloth.'),
(5,'yellow-sapphire','Yellow Sapphire','Pukhraj','Jupiter',NULL,'#F3C623','9',1.77,'Index finger','Gold','Thursday','Om Graam Greem Graum Sah Gurave Namah',1.00,'Yellow sapphire is Jupiter in stone: wisdom, teaching, fortune and good counsel. It is traditionally worn for learning, marriage and the growth of prosperity.','Hard and durable. Clean with warm soapy water; safe in ultrasonic cleaners if untreated.'),
(6,'diamond','Diamond','Heera','Venus',NULL,'#E6F1FF','10',2.42,'Middle or ring finger','Platinum or silver','Friday','Om Draam Dreem Draum Sah Shukraya Namah',0.30,'Diamond is the stone of Venus: love, beauty, art and refinement. It is worn to strengthen relationships, creativity and the enjoyment of life.','Extremely hard but can chip along cleavage planes. Clean with soapy water; store apart from other stones.'),
(7,'blue-sapphire','Blue Sapphire','Neelam','Saturn',NULL,'#2B49C9','9',1.77,'Middle finger','Silver or panchdhatu','Saturday','Om Praam Preem Praum Sah Shanaischaraya Namah',0.80,'Blue sapphire carries the intense, fast-acting energy of Saturn. It rewards discipline and can be demanding, so it is always tried on for a trial period before committing.','Hard and durable. Clean with warm soapy water. Remove during heavy manual work.'),
(8,'hessonite','Hessonite Garnet','Gomed','Rahu',NULL,'#B5651D','7-7.5',1.74,'Middle finger','Silver','Saturday','Om Raam Reem Raum Sah Rahave Namah',1.00,'Hessonite is the gem of Rahu: ambition, foreign lands and unconventional paths. It is worn to steady confusion and support bold change.','Clean with soapy water and a soft brush. Avoid sudden temperature changes.'),
(9,'cats-eye','Cat\'s Eye Chrysoberyl','Lehsunia','Ketu',NULL,'#8C9A3A','8.5',1.75,'Middle or ring finger','Silver or gold','Tuesday','Om Sraam Sreem Sraum Sah Ketave Namah',0.80,'Cat\'s eye is the stone of Ketu: detachment, intuition and protection. The sharp silky line across the stone is the mark of a true chatoyant.','Hard and tough. Clean with warm soapy water and dry with a soft cloth.'),
(10,'white-sapphire','White Sapphire','Safed Pukhraj','Venus',NULL,'#F4F7FB','9',1.77,'Middle or ring finger','Silver or platinum','Friday','Om Draam Dreem Draum Sah Shukraya Namah',0.80,'A luminous, durable and more accessible substitute for diamond when Venus is to be strengthened.','Hard and durable. Clean with warm soapy water.'),
(11,'moonstone','Moonstone','Chandrakant','Moon',NULL,'#CFD8EE','6-6.5',1.52,'Little finger','Silver','Monday','Om Shram Shreem Shraum Sah Chandraya Namah',1.00,'Moonstone, with its drifting blue glow, is a gentle substitute for pearl for emotional balance.','Cleaves easily. Keep from knocks and clean with a soft damp cloth.'),
(12,'amethyst','Amethyst','Jamunia','Saturn',NULL,'#7B4FB0','7',1.55,'Middle finger','Silver','Saturday','Om Praam Preem Praum Sah Shanaischaraya Namah',1.00,'Amethyst is the gentle upratna (substitute) for blue sapphire: focus, calm and sobriety without the intensity.','Fades in strong sunlight. Clean with soapy water and store away from light.');
/*!40000 ALTER TABLE `gem_types` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `gems` WRITE;
/*!40000 ALTER TABLE `gems` DISABLE KEYS */;
INSERT INTO `gems` (`id`, `gem_type_id`, `sku`, `slug`, `title`, `carat`, `dim_mm`, `cut`, `color_grade`, `clarity`, `origin`, `treatment`, `lab`, `certificate_no`, `price_usd`, `hex_color`, `description`, `status`, `reserved_until`, `reserved_by`, `created_at`) VALUES (1,1,'ZG-0001','ruby-3-77ct-zg-0001','3.77 ct Ruby (Manik), Mozambique',3.77,'8.4 x 6.6','round','Vivid red','Eye-clean','Mozambique','none','GRS','GRS-206613',3135.00,'#d01836','A vivid red ruby of 3.77 carats from Mozambique, cut as a round. No treatment: natural colour and clarity. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:51'),
(2,1,'ZG-0002','ruby-8-96ct-zg-0002','8.96 ct Ruby (Manik), Burma',8.96,'11.2 x 8.7','round','Pigeon blood-type red','Eye-clean','Burma (Mogok)','heated','GIA','GIA-226188',17740.00,'#d21a38','A pigeon blood-type red ruby of 8.96 carats from Burma (Mogok), cut as a round. Treatment disclosed: heated. Accompanied by a GIA report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:51'),
(3,1,'ZG-0003','ruby-8-47ct-zg-0003','8.47 ct Ruby (Manik), Mozambique',8.47,'11.0 x 8.6','round','Vivid red','Eye-clean','Mozambique','none','GII','GII-839350',17230.00,'#bf0725','A vivid red ruby of 8.47 carats from Mozambique, cut as a round. No treatment: natural colour and clarity. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:51'),
(4,1,'ZG-0004','ruby-7-81ct-zg-0004','7.81 ct Ruby (Manik), Mozambique',7.81,'10.7 x 8.3','oval','Deep red','Eye-clean','Mozambique','none','GII','GII-712825',10935.00,'#c50d2b','A deep red ruby of 7.81 carats from Mozambique, cut as a oval. No treatment: natural colour and clarity. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:52'),
(5,2,'ZG-0005','pearl-7-51ct-zg-0005','7.51 ct Pearl (Moti), Tahitian',7.51,'10.6 x 8.3','round','White with silver overtone','Eye-clean','Tahitian','none','GRS','GRS-188133',1080.00,'#e7e1d5','A white with silver overtone pearl of 7.51 carats from Tahitian, cut as a round. No treatment: natural colour and clarity. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:52'),
(6,2,'ZG-0006','pearl-6-68ct-zg-0006','6.68 ct Pearl (Moti), Tahitian',6.68,'10.2 x 8.0','round','White with silver overtone','Eye-clean','Tahitian','none','GRS','GRS-294191',505.00,'#e9e3d7','A white with silver overtone pearl of 6.68 carats from Tahitian, cut as a round. No treatment: natural colour and clarity. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:52'),
(7,2,'ZG-0007','pearl-4-11ct-zg-0007','4.11 ct Pearl (Moti), Akoya, Japan',4.11,'8.6 x 6.7','round','White with silver overtone','Eye-clean','Akoya, Japan','none','IGI','IGI-884170',385.00,'#f0eade','A white with silver overtone pearl of 4.11 carats from Akoya, Japan, cut as a round. No treatment: natural colour and clarity. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:53'),
(8,3,'ZG-0008','red-coral-4-36ct-zg-0008','4.36 ct Red Coral (Moonga), Mediterranean',4.36,'8.8 x 6.9','cabochon','Oxblood red','Eye-clean','Mediterranean','oiled','GII','GII-825160',255.00,'#d03e2d','A oxblood red red coral of 4.36 carats from Mediterranean, cut as a cabochon. Treatment disclosed: oiled. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:53'),
(9,3,'ZG-0009','red-coral-6-97ct-zg-0009','6.97 ct Red Coral (Moonga), Mediterranean',6.97,'10.3 x 8.0','cabochon','Oxblood red','Eye-clean','Mediterranean','oiled','IGI','IGI-643685',405.00,'#d64433','A oxblood red red coral of 6.97 carats from Mediterranean, cut as a cabochon. Treatment disclosed: oiled. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:53'),
(10,3,'ZG-0010','red-coral-5-43ct-zg-0010','5.43 ct Red Coral (Moonga), Mediterranean',5.43,'9.5 x 7.4','cabochon','Deep orange-red','Eye-clean','Mediterranean','oiled','Gubelin','Gubelin-727451',275.00,'#da4837','A deep orange-red red coral of 5.43 carats from Mediterranean, cut as a cabochon. Treatment disclosed: oiled. Accompanied by a Gubelin report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:54'),
(11,4,'ZG-0011','emerald-4-81ct-zg-0011','4.81 ct Emerald (Panna), Colombia',4.81,'9.1 x 7.1','oval','Deep forest green','Type III, minor inclusions','Colombia','none','GRS','GRS-772332',3290.00,'#1c9c68','A deep forest green emerald of 4.81 carats from Colombia, cut as a oval. No treatment: natural colour and clarity. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:54'),
(12,4,'ZG-0012','emerald-2-32ct-zg-0012','2.32 ct Emerald (Panna), Brazil',2.32,'7.1 x 5.5','emerald cut','Vivid green','Type III, minor inclusions','Brazil','oiled','GRS','GRS-354854',1375.00,'#1d9d69','A vivid green emerald of 2.32 carats from Brazil, cut as a emerald cut. Treatment disclosed: oiled. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:54'),
(13,4,'ZG-0013','emerald-7-89ct-zg-0013','7.89 ct Emerald (Panna), Zambia',7.89,'10.8 x 8.4','oval','Vivid green','Type III, minor inclusions','Zambia','none','GRS','GRS-111186',12595.00,'#21a16d','A vivid green emerald of 7.89 carats from Zambia, cut as a oval. No treatment: natural colour and clarity. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:54'),
(14,4,'ZG-0014','emerald-4-57ct-zg-0014','4.57 ct Emerald (Panna), Colombia',4.57,'9.0 x 7.0','cushion','Deep forest green','Type III, minor inclusions','Colombia','oiled','SSEF','SSEF-308674',4885.00,'#1b9b67','A deep forest green emerald of 4.57 carats from Colombia, cut as a cushion. Treatment disclosed: oiled. Accompanied by a SSEF report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:55'),
(15,5,'ZG-0015','yellow-sapphire-4-93ct-zg-0015','4.93 ct Yellow Sapphire (Pukhraj), Madagascar',4.93,'9.2 x 7.2','cushion','Golden yellow','Eye-clean','Madagascar','heated','GII','GII-122822',3760.00,'#edc01d','A golden yellow yellow sapphire of 4.93 carats from Madagascar, cut as a cushion. Treatment disclosed: heated. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:55'),
(16,5,'ZG-0016','yellow-sapphire-5-79ct-zg-0016','5.79 ct Yellow Sapphire (Pukhraj), Madagascar',5.79,'9.7 x 7.6','emerald cut','Golden yellow','Eye-clean','Madagascar','heated','IGI','IGI-607629',2960.00,'#f7ca27','A golden yellow yellow sapphire of 5.79 carats from Madagascar, cut as a emerald cut. Treatment disclosed: heated. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:55'),
(17,5,'ZG-0017','yellow-sapphire-2-35ct-zg-0017','2.35 ct Yellow Sapphire (Pukhraj), Madagascar',2.35,'7.2 x 5.6','round','Canary yellow','Eye-clean','Madagascar','heated','SSEF','SSEF-372910',980.00,'#f6c926','A canary yellow yellow sapphire of 2.35 carats from Madagascar, cut as a round. Treatment disclosed: heated. Accompanied by a SSEF report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:56'),
(18,5,'ZG-0018','yellow-sapphire-6-68ct-zg-0018','6.68 ct Yellow Sapphire (Pukhraj), Madagascar',6.68,'10.2 x 8.0','cushion','Canary yellow','Eye-clean','Madagascar','none','GII','GII-758282',3280.00,'#fccf2c','A canary yellow yellow sapphire of 6.68 carats from Madagascar, cut as a cushion. No treatment: natural colour and clarity. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:56'),
(19,6,'ZG-0019','diamond-1-06ct-zg-0019','1.06 ct Diamond (Heera), Russia',1.06,'5.5 x 4.3','emerald cut','G near-colorless','VVS2','Russia','none','GIA','GIA-589243',4575.00,'#e8f3ff','A g near-colorless diamond of 1.06 carats from Russia, cut as a emerald cut. No treatment: natural colour and clarity. Accompanied by a GIA report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:56'),
(20,6,'ZG-0020','diamond-0-62ct-zg-0020','0.62 ct Diamond (Heera), Russia',0.62,'4.6 x 3.6','oval','F colorless','VS1','Russia','none','SSEF','SSEF-613746',3095.00,'#dae5f3','A f colorless diamond of 0.62 carats from Russia, cut as a oval. No treatment: natural colour and clarity. Accompanied by a SSEF report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:57'),
(21,6,'ZG-0021','diamond-0-77ct-zg-0021','0.77 ct Diamond (Heera), Botswana',0.77,'4.9 x 3.8','oval','D-E colorless','VS2','Botswana','none','IGI','IGI-604513',3455.00,'#e4effd','A d-e colorless diamond of 0.77 carats from Botswana, cut as a oval. No treatment: natural colour and clarity. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:57'),
(22,7,'ZG-0022','blue-sapphire-8-82ct-zg-0022','8.82 ct Blue Sapphire (Neelam), Madagascar',8.82,'11.2 x 8.7','round','Cornflower blue','Eye-clean','Madagascar','heated','GII','GII-893933',16055.00,'#2c4aca','A cornflower blue blue sapphire of 8.82 carats from Madagascar, cut as a round. Treatment disclosed: heated. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:57'),
(23,7,'ZG-0023','blue-sapphire-6-59ct-zg-0023','6.59 ct Blue Sapphire (Neelam), Sri Lanka',6.59,'10.1 x 7.9','round','Cornflower blue','Eye-clean','Sri Lanka (Ceylon)','heated','GIA','GIA-408143',12915.00,'#2947c7','A cornflower blue blue sapphire of 6.59 carats from Sri Lanka (Ceylon), cut as a round. Treatment disclosed: heated. Accompanied by a GIA report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:58'),
(24,7,'ZG-0024','blue-sapphire-7-45ct-zg-0024','7.45 ct Blue Sapphire (Neelam), Sri Lanka',7.45,'10.5 x 8.2','emerald cut','Royal blue','Eye-clean','Sri Lanka (Ceylon)','heated','GRS','GRS-757509',13240.00,'#2b49c9','A royal blue blue sapphire of 7.45 carats from Sri Lanka (Ceylon), cut as a emerald cut. Treatment disclosed: heated. Accompanied by a GRS report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:58'),
(25,7,'ZG-0025','blue-sapphire-7-28ct-zg-0025','7.28 ct Blue Sapphire (Neelam), Kashmir-type',7.28,'10.5 x 8.2','cushion','Deep velvety blue','Eye-clean','Kashmir-type','heated','GII','GII-245752',13450.00,'#2d4bcb','A deep velvety blue blue sapphire of 7.28 carats from Kashmir-type, cut as a cushion. Treatment disclosed: heated. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:58'),
(26,7,'ZG-0026','blue-sapphire-5-62ct-zg-0026','5.62 ct Blue Sapphire (Neelam), Madagascar',5.62,'9.6 x 7.5','oval','Deep velvety blue','Eye-clean','Madagascar','heated','IGI','IGI-447904',10515.00,'#3654d4','A deep velvety blue blue sapphire of 5.62 carats from Madagascar, cut as a oval. Treatment disclosed: heated. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:58'),
(27,8,'ZG-0027','hessonite-6-69ct-zg-0027','6.69 ct Hessonite Garnet (Gomed), Sri Lanka',6.69,'10.2 x 8.0','cabochon','Cinnamon','Eye-clean','Sri Lanka','none','GII','GII-230384',370.00,'#ac5c14','A cinnamon hessonite garnet of 6.69 carats from Sri Lanka, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:59'),
(28,8,'ZG-0028','hessonite-7-72ct-zg-0028','7.72 ct Hessonite Garnet (Gomed), India',7.72,'10.7 x 8.3','cabochon','Honey orange','Eye-clean','India','none','Gubelin','Gubelin-882497',600.00,'#bd6d25','A honey orange hessonite garnet of 7.72 carats from India, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a Gubelin report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:59'),
(29,8,'ZG-0029','hessonite-8ct-zg-0029','8 ct Hessonite Garnet (Gomed), India',8.00,'10.8 x 8.4','cabochon','Cinnamon','Eye-clean','India','none','SSEF','SSEF-901703',190.00,'#bb6b23','A cinnamon hessonite garnet of 8 carats from India, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a SSEF report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:06:59'),
(30,9,'ZG-0030','cats-eye-7-3ct-zg-0030','7.3 ct Cat\'s Eye Chrysoberyl (Lehsunia), Brazil',7.30,'10.5 x 8.2','cabochon','Honey with sharp silver eye','Eye-clean','Brazil','none','SSEF','SSEF-316567',2055.00,'#839131','A honey with sharp silver eye cat\'s eye chrysoberyl of 7.3 carats from Brazil, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a SSEF report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:00'),
(31,9,'ZG-0031','cats-eye-4-97ct-zg-0031','4.97 ct Cat\'s Eye Chrysoberyl (Lehsunia), Brazil',4.97,'9.2 x 7.2','cabochon','Honey with sharp silver eye','Eye-clean','Brazil','none','IGI','IGI-182272',745.00,'#93a141','A honey with sharp silver eye cat\'s eye chrysoberyl of 4.97 carats from Brazil, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:00'),
(32,9,'ZG-0032','cats-eye-8-86ct-zg-0032','8.86 ct Cat\'s Eye Chrysoberyl (Lehsunia), Sri Lanka',8.86,'11.2 x 8.7','cabochon','Honey with sharp silver eye','Eye-clean','Sri Lanka','none','GII','GII-332377',2320.00,'#8a9838','A honey with sharp silver eye cat\'s eye chrysoberyl of 8.86 carats from Sri Lanka, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a GII report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:00'),
(33,10,'ZG-0033','white-sapphire-6-15ct-zg-0033','6.15 ct White Sapphire (Safed Pukhraj), Sri Lanka',6.15,'9.9 x 7.7','pear','Colorless','Eye-clean','Sri Lanka','heated','Gubelin','Gubelin-144840',685.00,'#fcffff','A colorless white sapphire of 6.15 carats from Sri Lanka, cut as a pear. Treatment disclosed: heated. Accompanied by a Gubelin report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:01'),
(34,10,'ZG-0034','white-sapphire-3-29ct-zg-0034','3.29 ct White Sapphire (Safed Pukhraj), Sri Lanka',3.29,'8.0 x 6.2','cushion','Colorless','Eye-clean','Sri Lanka','heated','GIA','GIA-805933',340.00,'#f2f5f9','A colorless white sapphire of 3.29 carats from Sri Lanka, cut as a cushion. Treatment disclosed: heated. Accompanied by a GIA report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:01'),
(35,11,'ZG-0035','moonstone-8-26ct-zg-0035','8.26 ct Moonstone (Chandrakant), India',8.26,'10.9 x 8.5','cabochon','Colorless with blue adularescence','Eye-clean','India','none','IGI','IGI-332985',165.00,'#d7e0f6','A colorless with blue adularescence moonstone of 8.26 carats from India, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:01'),
(36,11,'ZG-0036','moonstone-6-87ct-zg-0036','6.87 ct Moonstone (Chandrakant), India',6.87,'10.3 x 8.0','cabochon','Colorless with blue adularescence','Eye-clean','India','none','Gubelin','Gubelin-259575',145.00,'#ccd5eb','A colorless with blue adularescence moonstone of 6.87 carats from India, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a Gubelin report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:01'),
(37,11,'ZG-0037','moonstone-8-87ct-zg-0037','8.87 ct Moonstone (Chandrakant), Sri Lanka',8.87,'11.2 x 8.7','cabochon','Colorless with blue adularescence','Eye-clean','Sri Lanka','none','IGI','IGI-155715',510.00,'#cfd8ee','A colorless with blue adularescence moonstone of 8.87 carats from Sri Lanka, cut as a cabochon. No treatment: natural colour and clarity. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:02'),
(38,12,'ZG-0038','amethyst-6-63ct-zg-0038','6.63 ct Amethyst (Jamunia), Brazil',6.63,'10.1 x 7.9','cushion','Royal purple','Eye-clean','Brazil','none','IGI','IGI-936123',265.00,'#8559ba','A royal purple amethyst of 6.63 carats from Brazil, cut as a cushion. No treatment: natural colour and clarity. Accompanied by a IGI report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:02'),
(39,12,'ZG-0039','amethyst-6-64ct-zg-0039','6.64 ct Amethyst (Jamunia), Brazil',6.64,'10.1 x 7.9','emerald cut','Royal purple','Eye-clean','Brazil','none','SSEF','SSEF-180905',190.00,'#7044a5','A royal purple amethyst of 6.64 carats from Brazil, cut as a emerald cut. No treatment: natural colour and clarity. Accompanied by a SSEF report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:02'),
(40,12,'ZG-0040','amethyst-6-96ct-zg-0040','6.96 ct Amethyst (Jamunia), Uruguay',6.96,'10.3 x 8.0','pear','Royal purple','Eye-clean','Uruguay','none','GIA','GIA-229856',250.00,'#784cad','A royal purple amethyst of 6.96 carats from Uruguay, cut as a pear. No treatment: natural colour and clarity. Accompanied by a GIA report. This is a single stone: once it is sold it will not return.','available',NULL,NULL,'2026-11-28 06:07:03');
/*!40000 ALTER TABLE `gems` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` (`id`, `slug`, `title`, `kind`, `description`, `price_usd`, `stock`, `active`) VALUES (1,'energization-ritual','Gem energization ritual (pran pratishtha)','service','A priest performs the traditional mantra purification for your stone before it ships, with a short recording of the ritual.',45.00,99,1),
(2,'silver-ring-setting','Sterling silver ring setting (open back)','ring','Open-back setting so the stone touches the skin, sized to your finger.',85.00,40,1),
(3,'gold-ring-setting','18k gold ring setting (open back)','ring','Hand-finished 18k setting for primary stones, sized to your finger.',420.00,12,1),
(4,'panchdhatu-ring','Panchdhatu ring setting','ring','Traditional five-metal alloy setting, often prescribed for Saturn stones.',120.00,25,1),
(5,'pendant-setting','Silver pendant setting','pendant','Simple bail pendant for stones worn near the heart.',70.00,30,1),
(6,'rudraksha-mala','Five-mukhi rudraksha mala (108 beads)','kit','Hand-knotted mala for japa practice.',55.00,60,1),
(7,'ritual-kit','Stone wearing kit','kit','Ritual cloth, small brass lamp, incense and a printed wearing guide.',35.00,80,1),
(8,'gem-care-set','Gem care set','kit','Soft brush, polishing cloth and a travel pouch.',24.00,70,1);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `courses` WRITE;
/*!40000 ALTER TABLE `courses` DISABLE KEYS */;
INSERT INTO `courses` (`id`, `slug`, `title`, `subtitle`, `science`, `level`, `constellation`, `description`, `outcomes`, `price_usd`, `instructor`, `status`, `created_at`) VALUES (1,'vedic-astrology-foundations','Vedic Astrology Foundations','Read your first birth chart with confidence.','astrology','beginner','scorpius','A clear, practical introduction to Jyotish: the sidereal zodiac, the nine grahas, the twelve houses and the Vimshottari dasha timeline. You will finish able to read a real chart, including your own.','[\"Explain the sidereal zodiac and the Lahiri ayanamsa\",\"Place the nine grahas in signs and houses\",\"Find your lagna lord and its meaning\",\"Read the current Vimshottari dasha\"]',79.00,'Meera Iyer','published','2026-11-28 06:07:35'),
(2,'numerology-essentials','Numerology Essentials','The numbers hidden in your name and birth date.','numerology','beginner','libra','Learn the Chaldean and Pythagorean systems, the Lo Shu grid and personal year cycles, and apply them to real names and dates.','[\"Calculate birth, life path and name numbers\",\"Read a Lo Shu grid\",\"Work out your personal year\",\"Choose names and dates thoughtfully\"]',39.00,'Lucia Ferrante','published','2026-11-28 06:07:37'),
(3,'tarot-for-clarity','Tarot for Clarity','A grounded, ethical way to read the cards.','tarot','beginner','cassiopeia','Learn the structure of the 78-card deck, three reliable spreads and how to read with care for the person in front of you.','[\"Describe the major and minor arcana\",\"Read one-, three- and five-card spreads\",\"Interpret reversed cards without drama\",\"Hold an ethical reading\"]',49.00,'Lucia Ferrante','published','2026-11-28 06:07:40'),
(4,'palmistry-reading-the-hand','Palmistry: Reading the Hand','Lines, mounts and shapes, in plain language.','palmistry','beginner','ursa-major','A careful introduction to hand shapes, the major lines and the mounts, with advice on how to read without scaring anyone.','[\"Identify the four hand shapes\",\"Locate the heart, head, life and fate lines\",\"Read the mounts\",\"Give a kind and honest reading\"]',45.00,'Daniel Okafor','published','2026-11-28 06:07:42'),
(5,'vastu-for-modern-homes','Vastu for Modern Homes','Orientation, light and flow, without superstition.','vastu','intermediate','leo','The principles of Vastu Shastra applied to real apartments and houses: directions, the five elements and practical, low-cost adjustments.','[\"Find the eight directions and their elements\",\"Read a floor plan for orientation\",\"Apply gentle, low-cost corrections\",\"Avoid fear-based advice\"]',59.00,'Meera Iyer','published','2026-11-28 06:07:45'),
(6,'gemology-for-buyers','Gemology for Buyers','How to judge a stone and read a lab report.','gemology','beginner','lyra','A buyer\'s guide to coloured stones: the four Cs, treatments, origins, lab reports and how to ask the right questions.','[\"Judge colour, clarity, cut and carat\",\"Recognise common treatments\",\"Read a laboratory report\",\"Spot unrealistic prices\"]',69.00,'Daniel Okafor','published','2026-11-28 06:07:47');
/*!40000 ALTER TABLE `courses` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `lessons` WRITE;
/*!40000 ALTER TABLE `lessons` DISABLE KEYS */;
INSERT INTO `lessons` (`id`, `course_id`, `position`, `title`, `kind`, `duration_min`, `body`, `video_id`, `is_preview`, `star_x`, `star_y`, `quiz_json`) VALUES (1,1,1,'What Jyotish is, and what it is not','reading',6,'Jyotish, the Vedic science of light, uses the real positions of the planets at the moment of birth as a mirror for tendencies and timing. It does not predict fixed outcomes: it describes weather, and you choose how to dress for it.\n\nIn this course we always separate what the chart shows from what we infer, and we never make medical, legal or financial claims.',NULL,1,88.00,14.00,NULL),
(2,1,2,'The sidereal zodiac and the ayanamsa','reading',8,'The Vedic zodiac is anchored to the fixed stars. The tropical zodiac used in Western astrology drifts away from them by about one degree every seventy years. The gap today, about twenty-four degrees, is called the ayanamsa.\n\nThat is why your Vedic Sun sign is often the sign before the one you know. We use the Lahiri ayanamsa throughout.',NULL,0,76.00,22.00,NULL),
(3,1,3,'The nine grahas','reading',10,'The grahas are the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and the two lunar nodes, Rahu and Ketu. Each has significations: the Sun is the self, the Moon the mind, Mars energy, Mercury intellect, Jupiter wisdom, Venus love, Saturn discipline.\n\nThe nodes are mathematical points where the Moon\'s path crosses the Sun\'s, and are treated as shadow planets.',NULL,0,66.00,34.00,NULL),
(4,1,4,'The twelve houses','reading',6,'The chart is divided into twelve houses, each a field of life: self, wealth, courage, home, creativity, health, partnership, transformation, fortune, career, gains and loss.\n\nWe use whole-sign houses: the rising sign is the first house in full, and each following sign is the next house.',NULL,0,58.00,48.00,NULL),
(5,1,5,'Finding the lagna and its lord','reading',8,'The lagna, or ascendant, is the sign rising on the eastern horizon at the moment of birth. It changes about every two hours, which is why an accurate birth time matters.\n\nThe planet that rules your lagna sign is your lagna lord, the most important planet in the chart. Its condition colours everything else.',NULL,0,52.00,62.00,NULL),
(6,1,6,'Dignity: exalted, own and debilitated','reading',10,'A planet in its own sign or its sign of exaltation is strong and expresses its nature easily. A planet in its sign of debilitation struggles to deliver.\n\nDignity is a starting point, not a verdict: placement in a good house or aspects from friends can rescue a weak planet.',NULL,0,40.00,74.00,NULL),
(7,1,7,'The Vimshottari dasha timeline','reading',6,'Vimshottari dasha divides a life into planetary periods totalling 120 years, starting from the Moon\'s nakshatra at birth. Each major period, or mahadasha, activates the themes of its planet.\n\nTo read the present, find the current mahadasha and antardasha, then ask where that planet sits and what it rules in your chart.',NULL,0,24.00,82.00,NULL),
(8,1,8,'Quiz: foundations','quiz',5,'Check what you have learned. You need 60 percent to pass.',NULL,0,12.00,70.00,'[{\"q\":\"What does the ayanamsa measure?\",\"options\":[\"The Moon\'s speed\",\"The gap between the tropical and sidereal zodiacs\",\"The length of a dasha\",\"The size of a house\"],\"answer\":1},{\"q\":\"Which planet rules a Libra lagna?\",\"options\":[\"Mars\",\"Mercury\",\"Venus\",\"Saturn\"],\"answer\":2},{\"q\":\"How many years is the full Vimshottari cycle?\",\"options\":[\"90\",\"100\",\"108\",\"120\"],\"answer\":3}]'),
(9,2,1,'Why numbers? A short history','reading',6,'Number symbolism appears in many cultures, from Pythagorean schools in Greece to the Chaldean system of Babylon. Numerology treats numbers as patterns of character, not as magic.\n\nWe will use it as a language for reflection and not as proof of anything.',NULL,1,12.00,62.00,NULL),
(10,2,2,'Reducing numbers to a single digit','reading',8,'Add the digits of a number until one digit remains. 1987 becomes 1 + 9 + 8 + 7 = 25, then 2 + 5 = 7. Some traditions keep 11 and 22 as master numbers.\n\nThis simple reduction is the engine behind every calculation in the course.',NULL,0,28.00,40.00,NULL),
(11,2,3,'The birth number and the life path number','reading',10,'The birth number is the day of the month reduced to a single digit. The life path number reduces the whole date. Together they describe your innate temperament and the road you are travelling.\n\nA person born on the 14th has birth number 5, an energy of change and variety.',NULL,0,50.00,24.00,NULL),
(12,2,4,'The name number','reading',6,'Each letter has a value. The Chaldean system uses one to eight, leaving nine as a sacred number. Add the letters of a name and reduce the total.\n\nThe name number shows how you present yourself to the world, which is why people sometimes adjust spelling.',NULL,0,72.00,40.00,NULL),
(13,2,5,'The Lo Shu grid','reading',8,'The Lo Shu is a three-by-three magic square. Place each digit of your birth date in its cell. Missing digits show areas to consciously develop, and repeated digits show intensity.\n\nA grid with no 5 in the centre, for example, may suggest looking for steadiness.',NULL,0,88.00,62.00,NULL),
(14,2,6,'Personal year cycles','reading',10,'Add your birth day and month to the current year and reduce. This gives your personal year, a nine-year cycle from beginnings to completions.\n\nYear one favours starting, year nine favours finishing and letting go.',NULL,0,72.00,78.00,NULL),
(15,2,7,'Quiz: numerology','quiz',5,'Check what you have learned. You need 60 percent to pass.',NULL,0,50.00,84.00,'[{\"q\":\"What is 1987 reduced to a single digit?\",\"options\":[\"5\",\"7\",\"8\",\"9\"],\"answer\":1},{\"q\":\"The Chaldean system leaves out which digit for letters?\",\"options\":[\"1\",\"5\",\"8\",\"9\"],\"answer\":3},{\"q\":\"A birth on the 14th has which birth number?\",\"options\":[\"1\",\"4\",\"5\",\"14\"],\"answer\":2}]'),
(16,3,1,'How the deck is built','reading',6,'The tarot has seventy-eight cards: twenty-two major arcana, which mark big themes of a life, and fifty-six minor arcana in four suits, which describe daily experience.\n\nThe suits map to fire (wands), water (cups), air (swords) and earth (pentacles).',NULL,1,8.00,62.00,NULL),
(17,3,2,'The major arcana as a journey','reading',8,'From The Fool to The World, the majors can be read as one journey from innocence to wholeness. When a major appears, ask what larger chapter you are in.\n\nDo not hurry to the meaning in a book: first describe what you see on the card.',NULL,0,24.00,28.00,NULL),
(18,3,3,'The four suits and the court cards','reading',10,'Wands are energy and ambition. Cups are feeling and relationship. Swords are thought and conflict. Pentacles are work and money.\n\nThe court cards (page, knight, queen, king) are best read as ways of acting: stages of maturity in the suit\'s element.',NULL,0,46.00,54.00,NULL),
(19,3,4,'The one-card daily draw','reading',6,'Draw one card each morning, name three things you notice and ask what it invites you to pay attention to today. Review it in the evening.\n\nThis builds a personal vocabulary faster than any book.',NULL,0,66.00,22.00,NULL),
(20,3,5,'Three-card spreads','reading',8,'A simple past, present and future spread is a good start, but try situation, challenge and advice instead. It keeps the reading practical.\n\nRead the cards together as a sentence, not one by one.',NULL,0,90.00,44.00,NULL),
(21,3,6,'Reversed cards and ethics','reading',10,'A reversed card often means the energy is blocked, internal or delayed rather than bad. Read it as a question.\n\nNever predict death, illness or pregnancy, and never replace a doctor, lawyer or financial adviser.',NULL,0,78.00,74.00,NULL),
(22,3,7,'Quiz: tarot','quiz',5,'Check what you have learned. You need 60 percent to pass.',NULL,0,50.00,82.00,'[{\"q\":\"How many cards are in a tarot deck?\",\"options\":[\"52\",\"72\",\"78\",\"88\"],\"answer\":2},{\"q\":\"Which suit is linked to feeling and relationship?\",\"options\":[\"Wands\",\"Cups\",\"Swords\",\"Pentacles\"],\"answer\":1},{\"q\":\"A reversed card most usefully means…\",\"options\":[\"Bad luck\",\"A blocked or inward energy\",\"The reading is wrong\",\"Nothing\"],\"answer\":1}]'),
(23,4,1,'How to look at a hand','reading',6,'Start with the dominant hand for the present and the other for what you were born with. Look at the whole hand first: its shape, colour, warmth and the flexibility of the fingers.\n\nBring good light and be gentle: the hand is intimate.',NULL,1,8.00,34.00,NULL),
(24,4,2,'The four hand shapes','reading',8,'Earth hands are square with short fingers and speak of practicality. Air hands are square with long fingers and suggest thinkers. Fire hands have long palms and short fingers: energy and drive. Water hands are long with long fingers: sensitivity.\n\nShapes are tendencies, not boxes.',NULL,0,24.00,44.00,NULL),
(25,4,3,'The heart line','reading',10,'The heart line sits highest across the palm and describes how you give and receive affection. A long curved line suggests warmth. A short straight one suggests reserve.\n\nAvoid pronouncing on relationships: describe the style, not the outcome.',NULL,0,40.00,50.00,NULL),
(26,4,4,'The head line','reading',6,'The head line shows thinking style. A straight line points to pragmatism, a sloping one to imagination. A fork at the end, the writer\'s fork, is said to indicate two ways of seeing a problem.\n\nA broken line is not a bad sign: it is a change of mind.',NULL,0,56.00,40.00,NULL),
(27,4,5,'The life line and the fate line','reading',8,'The life line curves around the base of the thumb and shows vitality and life changes, not length of life. Never read it as how long someone will live.\n\nThe fate line runs up the centre and relates to career and sense of direction.',NULL,0,58.00,62.00,NULL),
(28,4,6,'The mounts','reading',10,'The fleshy pads under the fingers are the mounts: Jupiter (ambition), Saturn (seriousness), Apollo (creativity), Mercury (communication), Venus (love) and the Moon (imagination).\n\nA well-developed mount shows that quality is strong.',NULL,0,78.00,70.00,NULL),
(29,4,7,'Quiz: palmistry','quiz',5,'Check what you have learned. You need 60 percent to pass.',NULL,0,92.00,44.00,'[{\"q\":\"Which line describes thinking style?\",\"options\":[\"Heart line\",\"Head line\",\"Life line\",\"Fate line\"],\"answer\":1},{\"q\":\"The life line shows…\",\"options\":[\"How long you will live\",\"Vitality and life changes\",\"Wealth\",\"Marriage\"],\"answer\":1},{\"q\":\"Which mount is linked to creativity?\",\"options\":[\"Jupiter\",\"Saturn\",\"Apollo\",\"Venus\"],\"answer\":2}]'),
(30,5,1,'What Vastu is','reading',6,'Vastu Shastra is the traditional Indian science of space. At its core it is about orientation, light, air and the balance of the five elements in a building.\n\nGood Vastu usually overlaps with good design: natural light, ventilation and clear circulation.',NULL,1,20.00,80.00,NULL),
(31,5,2,'The eight directions and five elements','reading',8,'North-east is associated with water and clarity. South-east with fire. South-west with earth and stability. North-west with air.\n\nUse a real compass and not your phone\'s map orientation when checking a room.',NULL,0,14.00,56.00,NULL),
(32,5,3,'The entrance and the living room','reading',10,'The entrance is where energy, and in practice people and light, come in. Keep it clear, well lit and welcoming.\n\nThe living room is best in the north or east, with heavier furniture in the south or west.',NULL,0,26.00,34.00,NULL),
(33,5,4,'Kitchen and bedroom','reading',6,'The kitchen sits well in the south-east, the home of fire. The master bedroom is traditionally in the south-west for stability.\n\nIf your layout differs, a gentle correction is better than moving house.',NULL,0,44.00,22.00,NULL),
(34,5,5,'Gentle corrections','reading',8,'Rearrange furniture, add light, colour and plants and clear clutter. Avoid expensive structural changes sold on fear.\n\nA good consultant explains the reasoning and offers a free, simple fix first.',NULL,0,58.00,34.00,NULL),
(35,5,6,'Working with rented homes','reading',10,'You do not need to change a rented home. Focus on the bed, desk and entrance. Orient your desk to face north or east if possible.\n\nSmall habits matter more than large demolitions.',NULL,0,52.00,52.00,NULL),
(36,5,7,'Quiz: Vastu','quiz',5,'Check what you have learned. You need 60 percent to pass.',NULL,0,74.00,62.00,'[{\"q\":\"Which direction is linked to fire in Vastu?\",\"options\":[\"North-east\",\"South-east\",\"South-west\",\"North-west\"],\"answer\":1},{\"q\":\"A good first response to a Vastu problem is…\",\"options\":[\"Demolish a wall\",\"A gentle, low-cost correction\",\"Move house\",\"Buy a remedy\"],\"answer\":1},{\"q\":\"North-east is associated with…\",\"options\":[\"Fire\",\"Earth\",\"Water and clarity\",\"Metal\"],\"answer\":2}]'),
(37,6,1,'Why gemology matters for a buyer','reading',6,'Most people buy a stone once, and rely entirely on the seller. A little knowledge protects you and lets you appreciate what you are paying for.\n\nWe focus on the questions to ask and the documents to read.',NULL,1,50.00,10.00,NULL),
(38,6,2,'Colour: hue, tone and saturation','reading',8,'Colour is judged by hue (the basic colour), tone (light to dark) and saturation (vividness). The best stones are vivid and neither too light nor too dark.\n\nView a stone in daylight and warm light: some change a great deal.',NULL,0,38.00,34.00,NULL),
(39,6,3,'Clarity and inclusions','reading',10,'Nearly all coloured stones have inclusions. Eye-clean means none are visible at normal distance. Some inclusions are proof of natural origin, such as the silk in a sapphire.\n\nThe real question is whether an inclusion affects beauty or durability.',NULL,0,62.00,36.00,NULL),
(40,6,4,'Cut and carat','reading',6,'A well-cut stone is lively, with no window (a see-through area) and no dark extinction zone. Carat is weight: stones of different gem types of the same carat weight have different sizes.\n\nAlways check the millimetre size too.',NULL,0,34.00,62.00,NULL),
(41,6,5,'Treatments and disclosure','reading',8,'Heat treatment of sapphire and ruby is routine and accepted when disclosed. Oiling of emerald is also common. Fracture filling and diffusion are lower-value treatments and must be disclosed.\n\nThe price of an unheated stone is much higher: make sure you are paying for what you get.',NULL,0,66.00,64.00,NULL),
(42,6,6,'Reading a lab report','reading',10,'A report from a reputable lab lists species, weight, dimensions, colour, treatment and sometimes origin. Check that the report number matches the stone and ask for the lab\'s online verification.\n\nBe wary of reports from unknown labs.',NULL,0,42.00,86.00,NULL),
(43,6,7,'Quiz: gemology','quiz',5,'Check what you have learned. You need 60 percent to pass.',NULL,0,58.00,88.00,'[{\"q\":\"Which treatment is routine for sapphire and ruby?\",\"options\":[\"Heating\",\"Painting\",\"Dyeing red\",\"Coating\"],\"answer\":0},{\"q\":\"Eye-clean means…\",\"options\":[\"No inclusions exist\",\"No inclusions are visible at normal distance\",\"The stone is flawless\",\"The stone is synthetic\"],\"answer\":1},{\"q\":\"What should match the stone?\",\"options\":[\"The sales slip\",\"The lab report number\",\"The box\",\"The ring size\"],\"answer\":1}]');
/*!40000 ALTER TABLE `lessons` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `astrologers` WRITE;
/*!40000 ALTER TABLE `astrologers` DISABLE KEYS */;
INSERT INTO `astrologers` (`id`, `user_id`, `slug`, `name`, `headline`, `bio`, `specialties`, `languages`, `rating`, `price_usd`, `minutes`, `timezone`, `start_hour`, `end_hour`, `active`) VALUES (1,NULL,'meera-iyer','Meera Iyer','Vedic astrologer, 18 years. Career and relationships.','Meera studied Jyotish in a traditional lineage and has read over four thousand charts. She is known for clear, practical timing guidance.','[\"Vedic astrology\",\"Career\",\"Relationships\"]','[\"English\",\"Hindi\",\"Tamil\"]',4.9,79.00,60,'Asia/Kolkata',8,16,1),
(2,NULL,'daniel-okafor','Daniel Okafor','Gem consultant and Jyotish. Which stone, if any.','Daniel is a graduate gemologist and Jyotish practitioner. He believes the best answer is sometimes no stone at all.','[\"Gem selection\",\"Remedial astrology\",\"Numerology\"]','[\"English\",\"French\"]',4.8,69.00,45,'Europe/London',10,18,1),
(3,NULL,'lucia-ferrante','Lucia Ferrante','Tarot and numerology readings for life transitions.','Lucia combines tarot spreads with numerology for grounded, gentle readings during times of change.','[\"Tarot\",\"Numerology\",\"Life transitions\"]','[\"English\",\"Italian\",\"Spanish\"]',4.9,59.00,45,'America/New_York',11,19,1);
/*!40000 ALTER TABLE `astrologers` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `tarot_cards` WRITE;
/*!40000 ALTER TABLE `tarot_cards` DISABLE KEYS */;
INSERT INTO `tarot_cards` (`id`, `name`, `arcana`, `suit`, `upright`, `reversed`) VALUES (0,'The Fool','major',NULL,'New beginnings, leaps of faith, openness.','Recklessness, hesitation, fear of the unknown.'),
(1,'The Magician','major',NULL,'Skill, focus and the will to manifest.','Scattered effort, manipulation, untapped talent.'),
(2,'The High Priestess','major',NULL,'Intuition, quiet knowing, secrets.','Ignoring inner voice, hidden agendas.'),
(3,'The Empress','major',NULL,'Abundance, nurture, creativity.','Smothering, creative block, neglecting self-care.'),
(4,'The Emperor','major',NULL,'Structure, authority, steady leadership.','Rigidity, domination, lack of discipline.'),
(5,'The Hierophant','major',NULL,'Tradition, teaching, shared values.','Dogma, rebellion, breaking from convention.'),
(6,'The Lovers','major',NULL,'Union, alignment, an important choice.','Disharmony, misaligned values, indecision.'),
(7,'The Chariot','major',NULL,'Determination and victory through control.','Lack of direction, aggression, stalled momentum.'),
(8,'Strength','major',NULL,'Quiet courage, compassion, patience.','Self-doubt, raw impulse, low confidence.'),
(9,'The Hermit','major',NULL,'Solitude, searching, inner guidance.','Isolation, withdrawal, refusing counsel.'),
(10,'Wheel of Fortune','major',NULL,'Cycles, luck turning, destiny.','Resisting change, bad timing, loss of control.'),
(11,'Justice','major',NULL,'Fairness, truth, cause and effect.','Dishonesty, unfair outcome, avoiding accountability.'),
(12,'The Hanged Man','major',NULL,'Surrender, pause, a new perspective.','Stalling, needless sacrifice, resistance.'),
(13,'Death','major',NULL,'Endings that clear the way, transformation.','Clinging to the past, fear of change.'),
(14,'Temperance','major',NULL,'Balance, moderation, patient blending.','Excess, imbalance, impatience.'),
(15,'The Devil','major',NULL,'Attachment, shadow, temptation.','Release, breaking free, reclaiming power.'),
(16,'The Tower','major',NULL,'Sudden upheaval that frees what was false.','Avoiding disaster, fear of change, delayed collapse.'),
(17,'The Star','major',NULL,'Hope, renewal, calm after the storm.','Discouragement, lost faith, disconnection.'),
(18,'The Moon','major',NULL,'Dreams, illusion, the unconscious.','Clarity returning, fears fading, release of confusion.'),
(19,'The Sun','major',NULL,'Joy, vitality, success, clarity.','Temporary clouds, dimmed optimism.'),
(20,'Judgement','major',NULL,'Awakening, reckoning, a calling.','Self-doubt, avoiding the call, harsh self-judgement.'),
(21,'The World','major',NULL,'Completion, wholeness, a cycle fulfilled.','Loose ends, shortcuts, almost-there.'),
(22,'Ace of Wands','minor','Wands','A fresh seed of energy, ambition and creative fire.','A missed or blocked start in energy, ambition and creative fire.'),
(23,'Two of Wands','minor','Wands','Balance and choice in energy, ambition and creative fire.','Imbalance or indecision in energy, ambition and creative fire.'),
(24,'Three of Wands','minor','Wands','Early growth and collaboration in energy, ambition and creative fire.','Delay or friction in energy, ambition and creative fire.'),
(25,'Four of Wands','minor','Wands','Stability and rest in energy, ambition and creative fire.','Stagnation or restlessness in energy, ambition and creative fire.'),
(26,'Five of Wands','minor','Wands','Challenge and competition in energy, ambition and creative fire.','Recovery from conflict in energy, ambition and creative fire.'),
(27,'Six of Wands','minor','Wands','Harmony and progress in energy, ambition and creative fire.','Unfinished business in energy, ambition and creative fire.'),
(28,'Seven of Wands','minor','Wands','Testing and perseverance in energy, ambition and creative fire.','Doubt and scattered effort in energy, ambition and creative fire.'),
(29,'Eight of Wands','minor','Wands','Movement and mastery in energy, ambition and creative fire.','Haste or blocked flow in energy, ambition and creative fire.'),
(30,'Nine of Wands','minor','Wands','Near completion and resilience in energy, ambition and creative fire.','Exhaustion and anxiety in energy, ambition and creative fire.'),
(31,'Ten of Wands','minor','Wands','Fulfilment and the end of a cycle in energy, ambition and creative fire.','Overload and burden in energy, ambition and creative fire.'),
(32,'Page of Wands','minor','Wands','Curiosity and a message about energy, ambition and creative fire.','Immaturity or news delayed about energy, ambition and creative fire.'),
(33,'Knight of Wands','minor','Wands','Pursuit and momentum in energy, ambition and creative fire.','Impulsiveness or stalling in energy, ambition and creative fire.'),
(34,'Queen of Wands','minor','Wands','Nurturing mastery of energy, ambition and creative fire.','Insecurity or imbalance around energy, ambition and creative fire.'),
(35,'King of Wands','minor','Wands','Authority and command of energy, ambition and creative fire.','Misuse of power over energy, ambition and creative fire.'),
(36,'Ace of Cups','minor','Cups','A fresh seed of feeling, relationship and intuition.','A missed or blocked start in feeling, relationship and intuition.'),
(37,'Two of Cups','minor','Cups','Balance and choice in feeling, relationship and intuition.','Imbalance or indecision in feeling, relationship and intuition.'),
(38,'Three of Cups','minor','Cups','Early growth and collaboration in feeling, relationship and intuition.','Delay or friction in feeling, relationship and intuition.'),
(39,'Four of Cups','minor','Cups','Stability and rest in feeling, relationship and intuition.','Stagnation or restlessness in feeling, relationship and intuition.'),
(40,'Five of Cups','minor','Cups','Challenge and competition in feeling, relationship and intuition.','Recovery from conflict in feeling, relationship and intuition.'),
(41,'Six of Cups','minor','Cups','Harmony and progress in feeling, relationship and intuition.','Unfinished business in feeling, relationship and intuition.'),
(42,'Seven of Cups','minor','Cups','Testing and perseverance in feeling, relationship and intuition.','Doubt and scattered effort in feeling, relationship and intuition.'),
(43,'Eight of Cups','minor','Cups','Movement and mastery in feeling, relationship and intuition.','Haste or blocked flow in feeling, relationship and intuition.'),
(44,'Nine of Cups','minor','Cups','Near completion and resilience in feeling, relationship and intuition.','Exhaustion and anxiety in feeling, relationship and intuition.'),
(45,'Ten of Cups','minor','Cups','Fulfilment and the end of a cycle in feeling, relationship and intuition.','Overload and burden in feeling, relationship and intuition.'),
(46,'Page of Cups','minor','Cups','Curiosity and a message about feeling, relationship and intuition.','Immaturity or news delayed about feeling, relationship and intuition.'),
(47,'Knight of Cups','minor','Cups','Pursuit and momentum in feeling, relationship and intuition.','Impulsiveness or stalling in feeling, relationship and intuition.'),
(48,'Queen of Cups','minor','Cups','Nurturing mastery of feeling, relationship and intuition.','Insecurity or imbalance around feeling, relationship and intuition.'),
(49,'King of Cups','minor','Cups','Authority and command of feeling, relationship and intuition.','Misuse of power over feeling, relationship and intuition.'),
(50,'Ace of Swords','minor','Swords','A fresh seed of thought, truth and conflict.','A missed or blocked start in thought, truth and conflict.'),
(51,'Two of Swords','minor','Swords','Balance and choice in thought, truth and conflict.','Imbalance or indecision in thought, truth and conflict.'),
(52,'Three of Swords','minor','Swords','Early growth and collaboration in thought, truth and conflict.','Delay or friction in thought, truth and conflict.'),
(53,'Four of Swords','minor','Swords','Stability and rest in thought, truth and conflict.','Stagnation or restlessness in thought, truth and conflict.'),
(54,'Five of Swords','minor','Swords','Challenge and competition in thought, truth and conflict.','Recovery from conflict in thought, truth and conflict.'),
(55,'Six of Swords','minor','Swords','Harmony and progress in thought, truth and conflict.','Unfinished business in thought, truth and conflict.'),
(56,'Seven of Swords','minor','Swords','Testing and perseverance in thought, truth and conflict.','Doubt and scattered effort in thought, truth and conflict.'),
(57,'Eight of Swords','minor','Swords','Movement and mastery in thought, truth and conflict.','Haste or blocked flow in thought, truth and conflict.'),
(58,'Nine of Swords','minor','Swords','Near completion and resilience in thought, truth and conflict.','Exhaustion and anxiety in thought, truth and conflict.'),
(59,'Ten of Swords','minor','Swords','Fulfilment and the end of a cycle in thought, truth and conflict.','Overload and burden in thought, truth and conflict.'),
(60,'Page of Swords','minor','Swords','Curiosity and a message about thought, truth and conflict.','Immaturity or news delayed about thought, truth and conflict.'),
(61,'Knight of Swords','minor','Swords','Pursuit and momentum in thought, truth and conflict.','Impulsiveness or stalling in thought, truth and conflict.'),
(62,'Queen of Swords','minor','Swords','Nurturing mastery of thought, truth and conflict.','Insecurity or imbalance around thought, truth and conflict.'),
(63,'King of Swords','minor','Swords','Authority and command of thought, truth and conflict.','Misuse of power over thought, truth and conflict.'),
(64,'Ace of Pentacles','minor','Pentacles','A fresh seed of work, money and the material world.','A missed or blocked start in work, money and the material world.'),
(65,'Two of Pentacles','minor','Pentacles','Balance and choice in work, money and the material world.','Imbalance or indecision in work, money and the material world.'),
(66,'Three of Pentacles','minor','Pentacles','Early growth and collaboration in work, money and the material world.','Delay or friction in work, money and the material world.'),
(67,'Four of Pentacles','minor','Pentacles','Stability and rest in work, money and the material world.','Stagnation or restlessness in work, money and the material world.'),
(68,'Five of Pentacles','minor','Pentacles','Challenge and competition in work, money and the material world.','Recovery from conflict in work, money and the material world.'),
(69,'Six of Pentacles','minor','Pentacles','Harmony and progress in work, money and the material world.','Unfinished business in work, money and the material world.'),
(70,'Seven of Pentacles','minor','Pentacles','Testing and perseverance in work, money and the material world.','Doubt and scattered effort in work, money and the material world.'),
(71,'Eight of Pentacles','minor','Pentacles','Movement and mastery in work, money and the material world.','Haste or blocked flow in work, money and the material world.'),
(72,'Nine of Pentacles','minor','Pentacles','Near completion and resilience in work, money and the material world.','Exhaustion and anxiety in work, money and the material world.'),
(73,'Ten of Pentacles','minor','Pentacles','Fulfilment and the end of a cycle in work, money and the material world.','Overload and burden in work, money and the material world.'),
(74,'Page of Pentacles','minor','Pentacles','Curiosity and a message about work, money and the material world.','Immaturity or news delayed about work, money and the material world.'),
(75,'Knight of Pentacles','minor','Pentacles','Pursuit and momentum in work, money and the material world.','Impulsiveness or stalling in work, money and the material world.'),
(76,'Queen of Pentacles','minor','Pentacles','Nurturing mastery of work, money and the material world.','Insecurity or imbalance around work, money and the material world.'),
(77,'King of Pentacles','minor','Pentacles','Authority and command of work, money and the material world.','Misuse of power over work, money and the material world.');
/*!40000 ALTER TABLE `tarot_cards` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `articles` WRITE;
/*!40000 ALTER TABLE `articles` DISABLE KEYS */;
INSERT INTO `articles` (`id`, `slug`, `title`, `excerpt`, `body`, `tag`, `planet`, `status`, `published_at`) VALUES (1,'sun-in-vedic-astrology','Sun (Surya) in Vedic astrology: what it rules and how to work with it','Sun governs the soul, authority, vitality and the father. Here is how a strong or weak Sun shows up and what actually helps.','## What Sun rules\n\nSun, called Surya in Sanskrit, governs the soul, authority, vitality and the father. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Sun is strong\n\nA well-placed Sun tends to give a person with dignity, clear purpose and natural leadership.\n\n## When Sun is troubled\n\nAn afflicted or weak Sun can bring ego conflicts, low confidence and trouble with authority. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nOffer water to the rising Sun, keep regular hours and consider a ruby only after a chart check. Sun\'s day is Sunday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Sun','published','2026-11-28 06:07:29'),
(2,'moon-in-vedic-astrology','Moon (Chandra) in Vedic astrology: what it rules and how to work with it','Moon governs the mind, emotions, the mother and sleep. Here is how a strong or weak Moon shows up and what actually helps.','## What Moon rules\n\nMoon, called Chandra in Sanskrit, governs the mind, emotions, the mother and sleep. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Moon is strong\n\nA well-placed Moon tends to give emotional steadiness, empathy and popularity.\n\n## When Moon is troubled\n\nAn afflicted or weak Moon can bring anxiety, mood swings and disturbed sleep. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nKeep a regular sleep rhythm, spend quiet time near water and consider a pearl or moonstone. Moon\'s day is Monday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Moon','published','2026-11-28 06:07:30'),
(3,'mars-in-vedic-astrology','Mars (Mangala) in Vedic astrology: what it rules and how to work with it','Mars governs energy, courage, siblings and property. Here is how a strong or weak Mars shows up and what actually helps.','## What Mars rules\n\nMars, called Mangala in Sanskrit, governs energy, courage, siblings and property. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Mars is strong\n\nA well-placed Mars tends to give drive, discipline and decisive action.\n\n## When Mars is troubled\n\nAn afflicted or weak Mars can bring anger, accidents and impatience. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nPhysical exercise, disciplined routine and, where suitable, red coral. Mars\'s day is Tuesday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Mars','published','2026-11-28 06:07:30'),
(4,'mercury-in-vedic-astrology','Mercury (Budha) in Vedic astrology: what it rules and how to work with it','Mercury governs intellect, speech, commerce and learning. Here is how a strong or weak Mercury shows up and what actually helps.','## What Mercury rules\n\nMercury, called Budha in Sanskrit, governs intellect, speech, commerce and learning. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Mercury is strong\n\nA well-placed Mercury tends to give sharp thinking, wit and skill in trade.\n\n## When Mercury is troubled\n\nAn afflicted or weak Mercury can bring nervousness, miscommunication and scattered focus. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nStudy, writing and reading aloud; an emerald where the chart supports it. Mercury\'s day is Wednesday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Mercury','published','2026-11-28 06:07:30'),
(5,'jupiter-in-vedic-astrology','Jupiter (Guru) in Vedic astrology: what it rules and how to work with it','Jupiter governs wisdom, teachers, children, fortune and faith. Here is how a strong or weak Jupiter shows up and what actually helps.','## What Jupiter rules\n\nJupiter, called Guru in Sanskrit, governs wisdom, teachers, children, fortune and faith. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Jupiter is strong\n\nA well-placed Jupiter tends to give optimism, good counsel and generosity.\n\n## When Jupiter is troubled\n\nAn afflicted or weak Jupiter can bring poor judgement, excess and loss of faith. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nRespect teachers, share knowledge and wear yellow sapphire if Jupiter is a friend of the chart. Jupiter\'s day is Thursday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Jupiter','published','2026-11-28 06:07:31'),
(6,'venus-in-vedic-astrology','Venus (Shukra) in Vedic astrology: what it rules and how to work with it','Venus governs love, beauty, art, comfort and partnership. Here is how a strong or weak Venus shows up and what actually helps.','## What Venus rules\n\nVenus, called Shukra in Sanskrit, governs love, beauty, art, comfort and partnership. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Venus is strong\n\nA well-placed Venus tends to give charm, creativity and harmonious relationships.\n\n## When Venus is troubled\n\nAn afflicted or weak Venus can bring indulgence, relationship strain and a muted sense of beauty. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nArt, music and care for relationships; diamond or white sapphire if the chart agrees. Venus\'s day is Friday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Venus','published','2026-11-28 06:07:31'),
(7,'saturn-in-vedic-astrology','Saturn (Shani) in Vedic astrology: what it rules and how to work with it','Saturn governs discipline, time, endurance, service and karma. Here is how a strong or weak Saturn shows up and what actually helps.','## What Saturn rules\n\nSaturn, called Shani in Sanskrit, governs discipline, time, endurance, service and karma. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Saturn is strong\n\nA well-placed Saturn tends to give patience, mastery through effort and lasting success.\n\n## When Saturn is troubled\n\nAn afflicted or weak Saturn can bring delay, heaviness and fear. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nService, punctuality and honest work; blue sapphire only after a trial period. Saturn\'s day is Saturday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Saturn','published','2026-11-28 06:07:31'),
(8,'rahu-in-vedic-astrology','Rahu (Rahu) in Vedic astrology: what it rules and how to work with it','Rahu governs ambition, obsession, the foreign and the unconventional. Here is how a strong or weak Rahu shows up and what actually helps.','## What Rahu rules\n\nRahu, called Rahu in Sanskrit, governs ambition, obsession, the foreign and the unconventional. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Rahu is strong\n\nA well-placed Rahu tends to give bold innovation and success far from home.\n\n## When Rahu is troubled\n\nAn afflicted or weak Rahu can bring confusion, illusion and restless craving. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nGrounding routines and charity; hessonite after consultation. Rahu\'s day is Saturday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Rahu','published','2026-11-28 06:07:31'),
(9,'ketu-in-vedic-astrology','Ketu (Ketu) in Vedic astrology: what it rules and how to work with it','Ketu governs detachment, intuition, past-life skill and liberation. Here is how a strong or weak Ketu shows up and what actually helps.','## What Ketu rules\n\nKetu, called Ketu in Sanskrit, governs detachment, intuition, past-life skill and liberation. In your birth chart its sign, house and dignity show where that energy flows easily and where it needs effort.\n\n## When Ketu is strong\n\nA well-placed Ketu tends to give deep insight and spiritual focus.\n\n## When Ketu is troubled\n\nAn afflicted or weak Ketu can bring withdrawal, disorientation and sudden separations. This is a tendency, not a verdict: the rest of the chart and the current dasha matter just as much.\n\n## What helps\n\nMeditation and simplicity; cat\'s eye after consultation. Ketu\'s day is Tuesday, and many people choose it for quiet practices and for wearing a stone.\n\n## A note on honesty\n\nAstrology is a tool for reflection, not a guarantee. Nothing here is medical, legal or financial advice.','Graha','Ketu','published','2026-11-28 06:07:32'),
(10,'how-to-judge-a-gemstone','How to judge a gemstone: the four things that matter','Colour is the largest part of a coloured stone\'s value. Look for saturation that is vivid without being so dark that the stone loses life.','## Colour\n\nColour is the largest part of a coloured stone\'s value. Look for saturation that is vivid without being so dark that the stone loses life.\n\n## Clarity\n\nMost natural stones have inclusions. What matters is whether they are visible to the eye and whether they threaten the stone\'s durability.\n\n## Cut\n\nA good cut returns light evenly and has no dead or glassy zone in the centre.\n\n## Carat and certificate\n\nCarat is weight, not size. Always ask for an independent laboratory report, and read the treatment line.','Gemology',NULL,'published','2026-11-28 06:07:32'),
(11,'gemstone-treatments-explained','Heated, oiled, filled: gemstone treatments explained honestly','Most rubies and sapphires are heated to improve colour and clarity. Emeralds are routinely oiled. These are accepted trade practices when disclosed.','## Why treatments exist\n\nMost rubies and sapphires are heated to improve colour and clarity. Emeralds are routinely oiled. These are accepted trade practices when disclosed.\n\n## What to ask\n\nAsk for the treatment on the lab report and make sure it is listed on the product page. Unheated stones of good quality are rarer and priced higher.\n\n## Our policy\n\nEvery stone at Zenzicly shows its treatment in plain words next to the price.','Gemology',NULL,'published','2026-11-28 06:07:32'),
(12,'who-should-wear-blue-sapphire','Blue sapphire (Neelam): who should wear it, and who should not','Blue sapphire is the stone of Saturn. Saturn rewards discipline and can also magnify difficulty, which is why it is not worn casually.','## A powerful, demanding stone\n\nBlue sapphire is the stone of Saturn. Saturn rewards discipline and can also magnify difficulty, which is why it is not worn casually.\n\n## When it is considered\n\nTraditionally it is considered when Saturn is a functional benefic for your rising sign, for example the lord of a trine, and is well placed.\n\n## A trial first\n\nMany astrologers advise keeping the stone near you for a few days before wearing it and paying attention to how you feel and sleep.\n\n## When to avoid it\n\nIf Saturn rules a house of loss or struggle for your chart, the stone may not help. A short consultation is cheaper than a mistake.','Gem guide','Saturn','published','2026-11-28 06:07:33');
/*!40000 ALTER TABLE `articles` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `testimonials` WRITE;
/*!40000 ALTER TABLE `testimonials` DISABLE KEYS */;
INSERT INTO `testimonials` (`id`, `who`, `place`, `quote`, `rating`) VALUES (1,'Ananya R.','Pune','The chart reveal made me tear up a little. The stone recommendation came with a reason I could actually understand.',5),
(2,'Marcus T.','Toronto','Certificate, treatment disclosure, a loupe I could use on the page. It felt like buying from a jeweller I trust.',5),
(3,'Sofia L.','Madrid','I finished the numerology course and drew the whole constellation. I printed the certificate.',5),
(4,'Imran K.','Dubai','The consultation attached my chart automatically. We spent the whole hour on the answers, not the setup.',5),
(5,'Hannah B.','Leeds','The daily card and panchang are the first thing I open every morning.',5),
(6,'Rohan S.','Singapore','They told me not to buy the stone I came for. That is why I trust them.',5);
/*!40000 ALTER TABLE `testimonials` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

