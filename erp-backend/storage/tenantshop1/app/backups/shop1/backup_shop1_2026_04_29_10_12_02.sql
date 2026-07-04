-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: localhost    Database: tenantshop1
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attendances`
--

DROP TABLE IF EXISTS `attendances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendances` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `date` date NOT NULL,
  `check_in` time DEFAULT NULL,
  `check_out` time DEFAULT NULL,
  `status` enum('present','absent','late','half_day','holiday','leave') COLLATE utf8mb4_unicode_ci NOT NULL,
  `overtime_hours` decimal(4,2) NOT NULL DEFAULT '0.00',
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `attendances_employee_id_foreign` (`employee_id`),
  CONSTRAINT `attendances_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendances`
--

LOCK TABLES `attendances` WRITE;
/*!40000 ALTER TABLE `attendances` DISABLE KEYS */;
INSERT INTO `attendances` VALUES (1,1,'2026-04-24','09:00:00','18:00:00','present',0.00,NULL,'2026-04-23 23:52:02','2026-04-23 23:52:36',NULL),(2,2,'2026-04-24','09:00:00','18:00:00','present',0.00,NULL,'2026-04-23 23:52:02','2026-04-23 23:52:36',NULL),(3,3,'2026-04-24','09:00:00','18:00:00','present',0.00,NULL,'2026-04-23 23:52:02','2026-04-23 23:52:36',NULL),(4,4,'2026-04-24','09:00:00','18:00:00','present',0.00,NULL,'2026-04-23 23:52:02','2026-04-23 23:52:36',NULL),(5,5,'2026-04-24','09:00:00','18:00:00','present',0.00,NULL,'2026-04-23 23:52:02','2026-04-23 23:52:36',NULL);
/*!40000 ALTER TABLE `attendances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `branches`
--

DROP TABLE IF EXISTS `branches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `branches` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_main` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `branches_code_unique` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `branches`
--

LOCK TABLES `branches` WRITE;
/*!40000 ALTER TABLE `branches` DISABLE KEYS */;
INSERT INTO `branches` VALUES (1,'Head Office Dhaka','HQ-DHK','House 12, Road 5, Dhanmondi, Dhaka','01712345678','hq@testcompany.com',1,1,'2026-04-08 06:01:39','2026-04-08 06:01:39',NULL),(2,'Chittagong Outlet','BR-CTG-01','Agrabad Commercial Area, Chittagong','01812345678','ctg@testcompany.com',0,1,'2026-04-08 06:03:30','2026-04-08 06:03:30',NULL),(3,'Sylhet Branch','BR-SYL-01','Zindabazar, Sylhet','01912345678','sylhet@testcompany.com',0,1,'2026-04-08 06:04:58','2026-04-08 06:04:58',NULL),(4,'Rajshahi Distribution Center','BR-RJS-01','Shaheb Bazar, Rajshahi','01512345678','rajshahi@testcompany.com',0,1,'2026-04-08 06:06:24','2026-04-08 06:06:24',NULL);
/*!40000 ALTER TABLE `branches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `brands`
--

DROP TABLE IF EXISTS `brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `brands` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `brands_name_unique` (`name`),
  UNIQUE KEY `brands_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `brands`
--

LOCK TABLES `brands` WRITE;
/*!40000 ALTER TABLE `brands` DISABLE KEYS */;
INSERT INTO `brands` VALUES (1,'Samsung','samsung','uploads/brands/1775586165_69d54b756e280.png','Leading electronics brand known for smartphones, TVs, and home appliances',1,'2026-04-07 12:14:49','2026-04-07 12:22:45',NULL),(2,'Apple','apple','uploads/brands/1775639902_69d61d5ef2738.png','Premium technology brand famous for iPhone, MacBook, and ecosystem',1,'2026-04-08 03:18:23','2026-04-08 03:18:23',NULL),(3,'Nike','nike','uploads/brands/1775639975_69d61da7ebd01.png','Global sportswear brand specializing in footwear and apparel',1,'2026-04-08 03:19:36','2026-04-08 03:19:36',NULL),(4,'Adidas','adidas','uploads/brands/1775640040_69d61de808c58.png','Sports clothing and accessories manufacturer with global presence',1,'2026-04-08 03:20:40','2026-04-08 03:20:40',NULL),(5,'Dell','dell','uploads/brands/1775640104_69d61e281f72b.jpg','Computer technology company producing laptops, desktops, and servers',1,'2026-04-08 03:21:44','2026-04-08 03:21:44',NULL),(6,'HP','hp','uploads/brands/1775640162_69d61e621b17e.png','Known for printers, laptops, and enterprise computing solutions',1,'2026-04-08 03:22:42','2026-04-08 03:22:42',NULL),(7,'Xiaomi','xiaomi','uploads/brands/1775640238_69d61eae9879e.png','Affordable smartphones and smart devices manufacturer',1,'2026-04-08 03:23:58','2026-04-08 03:23:58',NULL),(8,'Unilever','unilever','uploads/brands/1775640308_69d61ef4c03a5.png','Consumer goods company offering food, beauty, and personal care products',1,'2026-04-08 03:25:08','2026-04-08 03:25:08',NULL),(9,'Nestlé','nestle','uploads/brands/1775640366_69d61f2e31b14.png','Multinational food and beverage company',1,'2026-04-08 03:26:06','2026-04-08 03:26:06',NULL),(10,'Zara','zara','uploads/brands/1775641557_69d623d51a073.jpg','Fast fashion clothing brand for modern styles',1,'2026-04-08 03:45:57','2026-04-08 03:45:57',NULL),(11,'Logitech','logitech','uploads/brands/1775751429_69d7d105d6852.jpg','All kinds of electronic devices and accessories',1,'2026-04-08 11:20:21','2026-04-09 10:17:09',NULL),(12,'JBL','jbl','uploads/brands/1775751375_69d7d0cf616aa.png','All kinds of jbl',1,'2026-04-08 11:21:51','2026-04-09 10:16:15',NULL),(13,'IKEA','ikea','uploads/brands/1775751267_69d7d063daab8.png','All kinds of  good',1,'2026-04-08 11:21:51','2026-04-09 10:14:55',NULL),(14,'Local Brand','local-brand','uploads/brands/1775751227_69d7d03b54bbd.jpg','All kinds of electronic devices and accessories',1,'2026-04-08 11:21:51','2026-04-09 10:13:47',NULL);
/*!40000 ALTER TABLE `brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cash_register_transactions`
--

DROP TABLE IF EXISTS `cash_register_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cash_register_transactions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `register_id` bigint unsigned NOT NULL,
  `type` enum('sale_in','return_out','expense_out','cash_in','cash_out') COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `reference_id` bigint unsigned DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `performed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `cash_register_transactions_register_id_foreign` (`register_id`),
  CONSTRAINT `cash_register_transactions_register_id_foreign` FOREIGN KEY (`register_id`) REFERENCES `cash_registers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cash_register_transactions`
--

LOCK TABLES `cash_register_transactions` WRITE;
/*!40000 ALTER TABLE `cash_register_transactions` DISABLE KEYS */;
INSERT INTO `cash_register_transactions` VALUES (1,3,'sale_in',77000.00,5,'Cash Sale - Inv: INV-2026-0005','2026-04-20 06:06:47','2026-04-20 06:06:47','2026-04-20 06:06:47'),(2,4,'return_out',40.00,3,'Sale Return Refund (Cash) - Ref: RET-20260422-0003','2026-04-22 01:12:28','2026-04-22 01:12:28','2026-04-22 01:12:28'),(3,5,'sale_in',465000.00,11,'Cash Sale - Inv: INV-2026-0011','2026-04-22 11:19:05','2026-04-22 11:19:05','2026-04-22 11:19:05'),(4,5,'sale_in',20000.00,12,'Cash Sale - Inv: INV-2026-0012','2026-04-22 11:26:48','2026-04-22 11:26:48','2026-04-22 11:26:48'),(5,5,'sale_in',10400.00,16,'Cash Sale - Inv: INV-2026-7PVSH0','2026-04-25 11:05:24','2026-04-25 11:05:24','2026-04-25 11:05:24');
/*!40000 ALTER TABLE `cash_register_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cash_registers`
--

DROP TABLE IF EXISTS `cash_registers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cash_registers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `branch_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `opening_balance` decimal(15,2) NOT NULL,
  `closing_balance` decimal(15,2) DEFAULT NULL,
  `expected_balance` decimal(15,2) DEFAULT NULL,
  `difference` decimal(15,2) DEFAULT NULL,
  `opened_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closed_at` timestamp NULL DEFAULT NULL,
  `status` enum('open','closed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `cash_registers_branch_id_foreign` (`branch_id`),
  KEY `cash_registers_user_id_foreign` (`user_id`),
  CONSTRAINT `cash_registers_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cash_registers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cash_registers`
--

LOCK TABLES `cash_registers` WRITE;
/*!40000 ALTER TABLE `cash_registers` DISABLE KEYS */;
INSERT INTO `cash_registers` VALUES (1,'Main Counter',1,1,1000.00,5000.00,1000.00,4000.00,'2026-04-18 13:05:19','2026-04-19 03:22:19','closed','for one day','2026-04-18 13:05:19','2026-04-19 03:22:19',NULL),(2,'Main Counter',1,1,20000.00,50000.00,20000.00,30000.00,'2026-04-20 05:05:46','2026-04-20 05:06:13','closed','for one days','2026-04-20 05:05:46','2026-04-20 05:06:13',NULL),(3,'Main Counter',1,1,1000.00,2500.00,78000.00,-75500.00,'2026-04-20 06:05:46','2026-04-20 06:13:02','closed','One day','2026-04-20 06:05:46','2026-04-20 06:13:02',NULL),(4,'Main Counter',1,1,2000.00,2500.00,1960.00,540.00,'2026-04-22 01:11:52','2026-04-22 01:13:52','closed',NULL,'2026-04-22 01:11:52','2026-04-22 01:13:52',NULL),(5,'Main Counter',2,1,1000.00,NULL,NULL,NULL,'2026-04-22 11:11:45',NULL,'open',NULL,'2026-04-22 11:11:45','2026-04-22 11:11:45',NULL);
/*!40000 ALTER TABLE `cash_registers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `parent_id` bigint unsigned DEFAULT NULL,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_slug_unique` (`slug`),
  KEY `categories_parent_id_foreign` (`parent_id`),
  CONSTRAINT `categories_parent_id_foreign` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Electronics','electronics-1775584977',NULL,'uploads/categories/1775584977_69d546d117ffb.jpg','All kinds of electronic devices and accessories',1,1,'2026-04-07 12:02:30','2026-04-07 12:02:57',NULL),(2,'Mobile Phones','mobile-phones-1775585053',1,'uploads/categories/1775585053_69d5471db65fd.jpg','Smartphones and mobile devices',2,1,'2026-04-07 12:03:58','2026-04-07 12:04:13',NULL),(3,'Laptops','laptops-1775585118',1,'uploads/categories/1775585118_69d5475eedb98.jpg','Personal and professional laptops',3,1,'2026-04-07 12:05:04','2026-04-07 12:05:18',NULL),(4,'Gaming Laptops','gaming-laptops-1775585468',3,'uploads/categories/1775585468_69d548bcb85b4.jpg','High performance laptops for gaming',4,1,'2026-04-07 12:06:06','2026-04-07 12:11:08',NULL),(5,'Clothing','clothing-1775585990',NULL,'uploads/categories/1775585990_69d54ac6cb579.jpg','Men’s and women’s fashion items',5,1,'2026-04-07 12:11:45','2026-04-07 12:19:50',NULL),(6,'Men T-Shirts','men-t-shirts-1775586084',5,'uploads/categories/1775586084_69d54b24b1d5d.jpg','Casual t-shirts for men',6,1,'2026-04-07 12:12:43','2026-04-07 12:21:24',NULL),(7,'Women Dresses','women-dresses-1775586094',5,'uploads/categories/1775586094_69d54b2eda023.jpg','Stylish dresses for women',7,1,'2026-04-07 12:13:10','2026-04-07 12:21:34',NULL),(8,'Furniture','furniture-1775751149',NULL,'uploads/categories/1775751149_69d7cfed1bf0b.jpg','All kinds of Furniture',8,1,'2026-04-08 11:21:51','2026-04-09 10:12:29',NULL),(9,'Accessories','accessories-1775751089',NULL,'uploads/categories/1775751089_69d7cfb1beffc.jpg','All kinds of accessories',5,1,'2026-04-08 11:21:51','2026-04-09 10:11:29',NULL);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_groups`
--

DROP TABLE IF EXISTS `customer_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_groups` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `discount` decimal(8,2) NOT NULL DEFAULT '0.00',
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_groups`
--

LOCK TABLES `customer_groups` WRITE;
/*!40000 ALTER TABLE `customer_groups` DISABLE KEYS */;
INSERT INTO `customer_groups` VALUES (1,'VIP Customers',10.00,'Premium customers who receive special discounts and priority service','2026-04-09 10:57:59','2026-04-09 10:57:59',NULL),(2,'Regular Customers',5.00,'General regular Customer','2026-04-09 10:59:36','2026-04-09 10:59:36',NULL),(3,'Wholesale Customers',15.00,'Bulk buyers eligible for higher discounts','2026-04-09 11:00:11','2026-04-09 11:00:11',NULL),(4,'New Customers',2.00,'Newly registered customers with introductory offers','2026-04-09 11:00:40','2026-04-09 11:00:40',NULL),(5,'Corporate Clients',12.00,'Business clients with contract-based pricing','2026-04-09 11:01:12','2026-04-09 11:01:12',NULL),(6,'Retail Customers',0.00,'Standard customers with no default discount','2026-04-09 11:01:49','2026-04-09 11:01:49',NULL),(7,'Loyal Customers',8.00,'Long-term customers rewarded for loyalty','2026-04-09 11:02:28','2026-04-09 11:02:28',NULL);
/*!40000 ALTER TABLE `customer_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `group_id` bigint unsigned DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `dob` date DEFAULT NULL,
  `tax_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `opening_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `current_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `credit_limit` decimal(15,2) DEFAULT NULL,
  `loyalty_points` int NOT NULL DEFAULT '0',
  `note` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `customers_code_unique` (`code`),
  KEY `customers_group_id_foreign` (`group_id`),
  CONSTRAINT `customers_group_id_foreign` FOREIGN KEY (`group_id`) REFERENCES `customer_groups` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES (1,'Rahim Uddin','CUST-M2QLP',NULL,'01712345678','rahim@gmail.com','Dhanmondi, Dhaka','1995-04-07',NULL,2000.00,2000.00,10000.00,0,NULL,1,'2026-04-09 11:15:44','2026-04-09 11:15:44',NULL),(2,'Karima Akter','CUST-LVQ9U',2,'01609345024','karima@gmail.com','Mirpur, Dhaka','2000-02-03',NULL,0.00,0.00,5000.00,0,NULL,1,'2026-04-09 11:26:35','2026-04-09 11:26:35',NULL),(3,'Hasan Mahmud','CUST-8JCX9',3,'01934567890','hasan@gmail.com','Agrabad, Chittagong','1992-04-02',NULL,5000.00,5000.00,20000.00,15,NULL,1,'2026-04-09 11:28:57','2026-04-23 11:44:49',NULL),(4,'Tanvir Hossain','CUST-FDAHH',5,'01645678901','tanvir@gmail.com','Agrabad, Chittagong','1996-04-09',NULL,1000.00,1100.00,15000.00,0,NULL,1,'2026-04-09 11:31:05','2026-04-22 11:19:05',NULL),(5,'Shila Begum','CUST-53ZFZ',7,'01609345025','shila@gmail.com','Agrabad, Chittagong','1990-04-15',NULL,0.00,0.00,8000.00,50,NULL,1,'2026-04-09 11:32:49','2026-04-09 12:28:43',NULL);
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_note_items`
--

DROP TABLE IF EXISTS `delivery_note_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_note_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `delivery_note_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `delivery_note_items_delivery_note_id_foreign` (`delivery_note_id`),
  KEY `delivery_note_items_product_id_foreign` (`product_id`),
  KEY `delivery_note_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `delivery_note_items_delivery_note_id_foreign` FOREIGN KEY (`delivery_note_id`) REFERENCES `delivery_notes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `delivery_note_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `delivery_note_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_note_items`
--

LOCK TABLES `delivery_note_items` WRITE;
/*!40000 ALTER TABLE `delivery_note_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `delivery_note_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_notes`
--

DROP TABLE IF EXISTS `delivery_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_notes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `delivery_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sale_id` bigint unsigned DEFAULT NULL,
  `customer_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `delivery_date` date NOT NULL,
  `status` enum('pending','delivered','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `shipping_address` text COLLATE utf8mb4_unicode_ci,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `delivery_notes_delivery_no_unique` (`delivery_no`),
  KEY `delivery_notes_sale_id_foreign` (`sale_id`),
  KEY `delivery_notes_customer_id_foreign` (`customer_id`),
  KEY `delivery_notes_user_id_foreign` (`user_id`),
  CONSTRAINT `delivery_notes_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `delivery_notes_sale_id_foreign` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE SET NULL,
  CONSTRAINT `delivery_notes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_notes`
--

LOCK TABLES `delivery_notes` WRITE;
/*!40000 ALTER TABLE `delivery_notes` DISABLE KEYS */;
/*!40000 ALTER TABLE `delivery_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Sales',NULL,1,'2026-04-23 23:19:29','2026-04-23 23:19:29',NULL),(2,'IT',NULL,1,'2026-04-23 23:19:41','2026-04-23 23:19:41',NULL),(3,'HR',NULL,1,'2026-04-23 23:19:49','2026-04-23 23:19:49',NULL),(4,'Management',NULL,1,'2026-04-23 23:20:44','2026-04-23 23:20:44',NULL),(5,'Inventory',NULL,1,'2026-04-23 23:21:34','2026-04-23 23:21:34',NULL),(6,'Logistics',NULL,1,'2026-04-23 23:22:17','2026-04-23 23:22:17',NULL);
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `designations`
--

DROP TABLE IF EXISTS `designations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `designations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `designations_department_id_foreign` (`department_id`),
  CONSTRAINT `designations_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `designations`
--

LOCK TABLES `designations` WRITE;
/*!40000 ALTER TABLE `designations` DISABLE KEYS */;
INSERT INTO `designations` VALUES (1,'Manager',NULL,NULL,'2026-04-23 23:20:07','2026-04-23 23:20:07',NULL),(2,'Cashier',NULL,NULL,'2026-04-23 23:20:23','2026-04-23 23:20:23',NULL),(3,'Store Manager',4,NULL,'2026-04-23 23:21:08','2026-04-23 23:21:08',NULL),(4,'Store Keeper',5,NULL,'2026-04-23 23:22:02','2026-04-23 23:22:02',NULL),(5,'Delivery Man',6,NULL,'2026-04-23 23:22:32','2026-04-23 23:22:32',NULL),(6,'Sales Executive',6,NULL,'2026-04-23 23:22:50','2026-04-23 23:22:50',NULL);
/*!40000 ALTER TABLE `designations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `designation_id` bigint unsigned DEFAULT NULL,
  `branch_id` bigint unsigned NOT NULL,
  `join_date` date NOT NULL,
  `basic_salary` decimal(15,2) NOT NULL,
  `nid` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `dob` date DEFAULT NULL,
  `gender` enum('male','female','other') COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employees_employee_id_unique` (`employee_id`),
  KEY `employees_user_id_foreign` (`user_id`),
  KEY `employees_department_id_foreign` (`department_id`),
  KEY `employees_designation_id_foreign` (`designation_id`),
  KEY `employees_branch_id_foreign` (`branch_id`),
  CONSTRAINT `employees_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `employees_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `employees_designation_id_foreign` FOREIGN KEY (`designation_id`) REFERENCES `designations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `employees_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,'EMP-001',NULL,'Md. Kamal Hossain','01609345021','kamal.manager@shopbd.com',4,3,1,'2025-04-24',50000.00,NULL,NULL,NULL,'male',NULL,1,'2026-04-23 23:28:39','2026-04-24 03:12:25',NULL),(2,'EMP-002',NULL,'Sumi Akter','01822334455','sumi.cashier@shopbd.com',1,2,1,'2025-04-24',18000.00,NULL,NULL,NULL,'female',NULL,1,'2026-04-23 23:32:13','2026-04-24 03:12:25',NULL),(3,'EMP-003',NULL,'Rafiul Islam','01933445566','rafi.inventory@shopbd.com',5,4,1,'2025-04-24',22000.00,NULL,NULL,NULL,'male',NULL,1,'2026-04-23 23:47:22','2026-04-24 03:12:25',NULL),(4,'EMP-004',NULL,'Tanha Rahman','01755667788','tanha.sales@shopbd.com',1,6,1,'2025-04-24',21000.00,NULL,NULL,NULL,'female',NULL,1,'2026-04-23 23:49:05','2026-04-24 03:12:25',NULL),(5,'EMP-005',NULL,'Imran Sheikh','01755667767','imran.delivery@shopbd.com',6,5,1,'2025-08-24',15000.00,NULL,NULL,NULL,'male',NULL,1,'2026-04-23 23:51:18','2026-04-24 03:12:25',NULL);
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expense_categories`
--

DROP TABLE IF EXISTS `expense_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expense_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expense_categories`
--

LOCK TABLES `expense_categories` WRITE;
/*!40000 ALTER TABLE `expense_categories` DISABLE KEYS */;
INSERT INTO `expense_categories` VALUES (1,'Office Rent','Monthly office space rent payment',1,'2026-04-18 12:29:36','2026-04-18 12:29:36',NULL),(2,'Utilities','Electricity, water, and gas bills',1,'2026-04-18 12:30:22','2026-04-18 12:30:22',NULL),(3,'Internet & Communication','Internet bill, phone, and communication costs',1,'2026-04-18 12:30:58','2026-04-18 12:30:58',NULL),(4,'Salaries & Wages','Employee salaries and staff payments',1,'2026-04-18 12:31:27','2026-04-18 12:31:27',NULL),(5,'Office Supplies','Stationery, printing materials, and office items',1,'2026-04-18 12:32:16','2026-04-18 12:32:16',NULL);
/*!40000 ALTER TABLE `expense_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` bigint unsigned NOT NULL,
  `branch_id` bigint unsigned DEFAULT NULL,
  `user_id` bigint unsigned NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `expense_date` date NOT NULL,
  `payment_method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `attachment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `expenses_reference_no_unique` (`reference_no`),
  KEY `expenses_category_id_foreign` (`category_id`),
  KEY `expenses_branch_id_foreign` (`branch_id`),
  KEY `expenses_user_id_foreign` (`user_id`),
  CONSTRAINT `expenses_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE SET NULL,
  CONSTRAINT `expenses_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `expense_categories` (`id`),
  CONSTRAINT `expenses_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
INSERT INTO `expenses` VALUES (1,'EXP-2026-0001',1,1,1,10000.00,'2026-04-18','cash','April month office rent payment',NULL,'2026-04-18 12:34:02','2026-04-18 12:34:02',NULL),(2,'EXP-2026-0002',2,1,1,3200.00,'2026-04-18','cash','Electricity and water bill for April',NULL,'2026-04-18 12:35:23','2026-04-18 12:35:23',NULL),(3,'EXP-2026-0003',3,1,1,1200.00,'2026-04-18','bkash','Monthly broadband internet bill',NULL,'2026-04-18 12:36:53','2026-04-18 12:36:53',NULL),(4,'EXP-2026-0004',5,1,1,850.00,'2026-04-18','cash','Purchased stationery and printer paper',NULL,'2026-04-18 12:37:52','2026-04-18 12:37:52',NULL),(5,'EXP-2026-0005',5,1,1,200.00,'2026-04-20','cash','For snacks',NULL,'2026-04-20 05:17:58','2026-04-20 05:17:58',NULL),(6,'EXP-2026-0006',2,1,1,100.00,'2026-04-20','cash','Calender',NULL,'2026-04-20 06:04:24','2026-04-20 06:04:24',NULL);
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `held_order_items`
--

DROP TABLE IF EXISTS `held_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `held_order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `held_order_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_price` decimal(15,4) NOT NULL,
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `held_order_items_held_order_id_foreign` (`held_order_id`),
  KEY `held_order_items_product_id_foreign` (`product_id`),
  CONSTRAINT `held_order_items_held_order_id_foreign` FOREIGN KEY (`held_order_id`) REFERENCES `held_orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `held_order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `held_order_items`
--

LOCK TABLES `held_order_items` WRITE;
/*!40000 ALTER TABLE `held_order_items` DISABLE KEYS */;
INSERT INTO `held_order_items` VALUES (1,1,17,6,1.0000,40.0000,0.00,'2026-04-21 22:58:06','2026-04-21 22:58:26','2026-04-21 22:58:26'),(2,1,16,NULL,1.0000,1800.0000,0.00,'2026-04-21 22:58:06','2026-04-21 22:58:26','2026-04-21 22:58:26'),(3,2,17,6,1.0000,40.0000,0.00,'2026-04-21 22:59:14','2026-04-21 22:59:47','2026-04-21 22:59:47'),(4,2,16,NULL,1.0000,1800.0000,0.00,'2026-04-21 22:59:14','2026-04-21 22:59:47','2026-04-21 22:59:47'),(5,3,17,6,1.0000,40.0000,0.00,'2026-04-21 23:03:04','2026-04-21 23:03:48','2026-04-21 23:03:48'),(6,3,12,NULL,1.0000,2200.0000,0.00,'2026-04-21 23:03:04','2026-04-21 23:03:48','2026-04-21 23:03:48'),(7,4,17,6,1.0000,40.0000,0.00,'2026-04-21 23:25:02','2026-04-21 23:25:24','2026-04-21 23:25:24'),(8,4,16,NULL,1.0000,1800.0000,0.00,'2026-04-21 23:25:02','2026-04-21 23:25:24','2026-04-21 23:25:24'),(9,5,17,6,1.0000,40.0000,0.00,'2026-04-21 23:25:56','2026-04-21 23:25:56',NULL),(10,5,16,NULL,1.0000,1800.0000,0.00,'2026-04-21 23:25:56','2026-04-21 23:25:56',NULL);
/*!40000 ALTER TABLE `held_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `held_orders`
--

DROP TABLE IF EXISTS `held_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `held_orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` bigint unsigned DEFAULT NULL,
  `user_id` bigint unsigned NOT NULL,
  `branch_id` bigint unsigned DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `subtotal` decimal(15,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `held_orders_customer_id_foreign` (`customer_id`),
  KEY `held_orders_user_id_foreign` (`user_id`),
  KEY `held_orders_branch_id_foreign` (`branch_id`),
  CONSTRAINT `held_orders_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `held_orders_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `held_orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `held_orders`
--

LOCK TABLES `held_orders` WRITE;
/*!40000 ALTER TABLE `held_orders` DISABLE KEYS */;
INSERT INTO `held_orders` VALUES (1,'HLD-D8A9BA',NULL,1,1,'Hold this order',1840.00,'2026-04-21 22:58:05','2026-04-21 22:58:26','2026-04-21 22:58:26'),(2,'HLD-2CB446',NULL,1,1,'hold',1840.00,'2026-04-21 22:59:14','2026-04-21 22:59:47','2026-04-21 22:59:47'),(3,'HLD-83D4E4',NULL,1,1,'hold',2240.00,'2026-04-21 23:03:04','2026-04-21 23:03:48','2026-04-21 23:03:48'),(4,'HLD-EDEC5D',NULL,1,1,'hold',1840.00,'2026-04-21 23:25:02','2026-04-21 23:25:24','2026-04-21 23:25:24'),(5,'HLD-4D8D84',NULL,1,1,'hold',1840.00,'2026-04-21 23:25:56','2026-04-21 23:25:56',NULL);
/*!40000 ALTER TABLE `held_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_types`
--

DROP TABLE IF EXISTS `leave_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_types` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `days_allowed` int NOT NULL,
  `is_paid` tinyint(1) NOT NULL DEFAULT '1',
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_types`
--

LOCK TABLES `leave_types` WRITE;
/*!40000 ALTER TABLE `leave_types` DISABLE KEYS */;
INSERT INTO `leave_types` VALUES (1,'Casual Leave',10,1,NULL,'2026-04-24 02:01:28','2026-04-24 02:01:28',NULL),(2,'Sick Leave',12,1,NULL,'2026-04-24 02:02:05','2026-04-24 02:02:05',NULL),(3,'Annual Leave',15,1,NULL,'2026-04-24 02:02:34','2026-04-24 02:02:34',NULL),(4,'Festival Leave (Eid etc)',7,1,NULL,'2026-04-24 02:03:09','2026-04-24 02:03:09',NULL),(5,'Emergency Leave',5,1,NULL,'2026-04-24 02:03:34','2026-04-24 02:03:34',NULL);
/*!40000 ALTER TABLE `leave_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leaves`
--

DROP TABLE IF EXISTS `leaves`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leaves` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `leave_type_id` bigint unsigned NOT NULL,
  `from_date` date NOT NULL,
  `to_date` date NOT NULL,
  `days` int NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `approved_by` bigint unsigned DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `leaves_employee_id_foreign` (`employee_id`),
  KEY `leaves_leave_type_id_foreign` (`leave_type_id`),
  KEY `leaves_approved_by_foreign` (`approved_by`),
  CONSTRAINT `leaves_approved_by_foreign` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leaves_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `leaves_leave_type_id_foreign` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leaves`
--

LOCK TABLES `leaves` WRITE;
/*!40000 ALTER TABLE `leaves` DISABLE KEYS */;
INSERT INTO `leaves` VALUES (1,5,1,'2026-04-25','2026-04-26',2,'Personal family matters, need to travel to village.','pending',NULL,NULL,NULL,'2026-04-24 02:05:32','2026-04-24 02:05:32',NULL),(2,4,2,'2026-04-20','2026-04-22',3,'Fever and doctor advised rest for 3 days.','approved',1,'2026-04-25 11:10:20',NULL,'2026-04-24 02:08:39','2026-04-25 11:10:20',NULL);
/*!40000 ALTER TABLE `leaves` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_04_05_125051_create_personal_access_tokens_table',1),(5,'2026_04_05_131247_create_permission_tables',1),(6,'2026_04_06_180517_create_categories_table',1),(7,'2026_04_06_180621_create_brands_table',1),(8,'2026_04_07_163641_create_units_table',1),(9,'2026_04_07_170415_create_products_table',1),(10,'2026_04_08_095538_create_product_variants_table',2),(11,'2026_04_08_114020_create_branches_table',3),(12,'2026_04_08_121129_create_stock_adjustments_table',4),(13,'2026_04_08_132549_create_stock_transfers_table',5),(14,'2026_04_08_132602_create_stock_transfer_items_table',5),(15,'2026_04_08_153658_add_wholesale_price_to_product_variants_table',6),(16,'2026_04_08_155841_create_product_serials_table',7),(17,'2026_04_08_180009_create_supplier_groups_table',8),(18,'2026_04_08_180020_create_suppliers_table',8),(19,'2026_04_09_164544_create_customer_groups_table',9),(20,'2026_04_09_164550_create_customers_table',9),(23,'2026_04_10_040826_create_purchases_table',10),(24,'2026_04_10_040840_create_purchase_items_table',10),(25,'2026_04_10_142908_create_purchase_payments_table',11),(26,'2026_04_10_144043_create_purchase_returns_table',12),(27,'2026_04_10_144120_create_purchase_return_items_table',12),(28,'2026_04_10_162122_create_supplier_payments_table',13),(29,'2026_04_15_112849_create_sales_table',14),(30,'2026_04_15_112859_create_sale_items_table',14),(31,'2026_04_15_112911_create_sale_payments_table',14),(32,'2026_04_15_170818_create_sale_returns_table',15),(33,'2026_04_15_170823_create_sale_return_items_table',16),(34,'2026_04_15_185405_create_quotations_table',17),(35,'2026_04_15_185421_create_quotation_items_table',17),(36,'2026_04_16_093920_create_proforma_invoices_table',18),(37,'2026_04_16_094258_create_proforma_invoice_items_table',18),(38,'2026_04_16_144727_create_delivery_notes_table',19),(39,'2026_04_16_144736_create_delivery_note_items_table',19),(40,'2026_04_18_181729_create_expense_categories_table',20),(41,'2026_04_18_181734_create_expenses_table',20),(42,'2026_04_18_185509_create_cash_registers_table',21),(43,'2026_04_18_185523_create_cash_register_transactions_table',21),(44,'2026_04_19_093238_create_tax_rates_table',22),(46,'2026_04_20_185309_create_held_orders_table',24),(47,'2026_04_20_185323_create_held_order_items_table',24),(48,'2026_04_24_034828_create_hr_tables',25),(49,'2026_04_25_175620_create_salary_adjustments_table',26),(50,'2026_04_19_173934_create_settings_table',27),(51,'0001_01_01_000000_create_users_table',28);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `model_has_permissions`
--

DROP TABLE IF EXISTS `model_has_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `model_has_permissions` (
  `permission_id` bigint unsigned NOT NULL,
  `model_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `model_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`permission_id`,`model_id`,`model_type`),
  KEY `model_has_permissions_model_id_model_type_index` (`model_id`,`model_type`),
  CONSTRAINT `model_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `model_has_permissions`
--

LOCK TABLES `model_has_permissions` WRITE;
/*!40000 ALTER TABLE `model_has_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `model_has_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `model_has_roles`
--

DROP TABLE IF EXISTS `model_has_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `model_has_roles` (
  `role_id` bigint unsigned NOT NULL,
  `model_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `model_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`role_id`,`model_id`,`model_type`),
  KEY `model_has_roles_model_id_model_type_index` (`model_id`,`model_type`),
  CONSTRAINT `model_has_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `model_has_roles`
--

LOCK TABLES `model_has_roles` WRITE;
/*!40000 ALTER TABLE `model_has_roles` DISABLE KEYS */;
INSERT INTO `model_has_roles` VALUES (2,'App\\Models\\User',1),(1,'App\\Models\\User',2);
/*!40000 ALTER TABLE `model_has_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payrolls`
--

DROP TABLE IF EXISTS `payrolls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payrolls` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `month` tinyint unsigned NOT NULL,
  `year` smallint unsigned NOT NULL,
  `basic_salary` decimal(15,2) NOT NULL,
  `working_days` int NOT NULL,
  `present_days` int NOT NULL,
  `absent_days` int NOT NULL,
  `absent_deduction` decimal(15,2) NOT NULL DEFAULT '0.00',
  `overtime_pay` decimal(15,2) NOT NULL DEFAULT '0.00',
  `bonus` decimal(15,2) NOT NULL DEFAULT '0.00',
  `advance_deduction` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tax_deduction` decimal(15,2) NOT NULL DEFAULT '0.00',
  `other_deduction` decimal(15,2) NOT NULL DEFAULT '0.00',
  `net_salary` decimal(15,2) NOT NULL,
  `status` enum('draft','paid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `paid_at` timestamp NULL DEFAULT NULL,
  `payment_method` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payrolls_employee_id_foreign` (`employee_id`),
  CONSTRAINT `payrolls_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payrolls`
--

LOCK TABLES `payrolls` WRITE;
/*!40000 ALTER TABLE `payrolls` DISABLE KEYS */;
INSERT INTO `payrolls` VALUES (1,1,4,2026,50000.00,30,30,0,0.00,0.00,0.00,0.00,0.00,0.00,50000.00,'paid','2026-04-24 11:44:56','cash','Cash','2026-04-24 10:14:52','2026-04-24 11:44:56',NULL),(2,2,4,2026,18000.00,30,30,0,0.00,0.00,0.00,0.00,0.00,0.00,18000.00,'draft',NULL,NULL,NULL,'2026-04-24 10:14:52','2026-04-24 10:14:52',NULL),(3,3,4,2026,22000.00,30,30,0,0.00,0.00,0.00,0.00,0.00,0.00,22000.00,'draft',NULL,NULL,NULL,'2026-04-24 10:14:52','2026-04-24 10:14:52',NULL),(4,4,4,2026,21000.00,30,30,0,0.00,0.00,0.00,0.00,0.00,0.00,21000.00,'draft',NULL,NULL,NULL,'2026-04-24 10:14:52','2026-04-24 10:14:52',NULL),(5,5,4,2026,15000.00,30,30,0,0.00,0.00,0.00,0.00,0.00,0.00,15000.00,'draft',NULL,NULL,NULL,'2026-04-24 10:14:52','2026-04-24 10:14:52',NULL);
/*!40000 ALTER TABLE `payrolls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guard_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_name_guard_name_unique` (`name`,`guard_name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'sales.create','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(2,'sales.view','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(3,'sales.delete','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(4,'inventory.manage','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(5,'reports.view','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(6,'settings.manage','web','2026-04-27 12:34:26','2026-04-27 12:34:26');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (1,'App\\Models\\User',1,'auth_token','5086c8b5313564051be0502dfdfa927543e79fd0c1afbf33492efbe6201d5389','[\"*\"]','2026-04-07 12:24:30',NULL,'2026-04-07 11:59:47','2026-04-07 12:24:30'),(2,'App\\Models\\User',1,'auth_token','91f9907426d0268e7c8d9ae8af810f5454d91b8d20d3852b00dcc1028063ef24','[\"*\"]','2026-04-08 04:55:12',NULL,'2026-04-08 03:16:09','2026-04-08 04:55:12'),(3,'App\\Models\\User',1,'auth_token','369c854c5a6ddb7fdb6066cfabb6ea61878291ddf43098aed1cfa378a1c452a0','[\"*\"]','2026-04-08 05:28:33',NULL,'2026-04-08 05:13:17','2026-04-08 05:28:33'),(4,'App\\Models\\User',1,'auth_token','644f6ac70f396d313f600853b93bf3b112fb326c9c735c77861c66543197ed18','[\"*\"]','2026-04-08 05:46:40',NULL,'2026-04-08 05:32:27','2026-04-08 05:46:40'),(5,'App\\Models\\User',1,'auth_token','d04b9a664d1c9cb6b12c09d2ac165b3ac6bc277f9894b6c5fff9819f8e7514d8','[\"*\"]','2026-04-08 12:07:19',NULL,'2026-04-08 05:47:53','2026-04-08 12:07:19'),(6,'App\\Models\\User',1,'auth_token','a6b1c4795bd69634ecf66fd1b27ff9ee586320999e2e27ae411fc96c69718673','[\"*\"]','2026-04-08 23:41:53',NULL,'2026-04-08 23:41:33','2026-04-08 23:41:53'),(7,'App\\Models\\User',1,'auth_token','c7eb5b8002ddaec4f2ea694e11675be4d9f0e51f329c9bc83d79e3f346ca7e67','[\"*\"]','2026-04-09 00:04:28',NULL,'2026-04-08 23:45:35','2026-04-09 00:04:28'),(8,'App\\Models\\User',1,'auth_token','d7d38653c7aeb8f4518865bcbeacfba0b81cd4941b05f9a4c39d26ad2fad803b','[\"*\"]','2026-04-09 03:27:27',NULL,'2026-04-09 02:38:14','2026-04-09 03:27:27'),(9,'App\\Models\\User',1,'auth_token','764727b3516acfab899421090987a38c9dd9280fde0851bc6b9ab96ad315ad9d','[\"*\"]','2026-04-09 10:02:17',NULL,'2026-04-09 08:48:55','2026-04-09 10:02:17'),(10,'App\\Models\\User',1,'auth_token','30b80f7fbc3a1ff3872974d8b95d7990f23b40fce90e9be6abddccf3a3ae143f','[\"*\"]','2026-04-09 12:29:26',NULL,'2026-04-09 10:03:51','2026-04-09 12:29:26'),(11,'App\\Models\\User',1,'auth_token','8639d1c2c4a69441fdbe7b6b7fd90cf32b4f8c3d0b4a5ee416953260d9800cba','[\"*\"]','2026-04-10 00:54:50',NULL,'2026-04-09 21:59:48','2026-04-10 00:54:50'),(12,'App\\Models\\User',1,'auth_token','a734775bc4e089f46faf635b57127df4c0312dce82efd7ca5f9b82cb42b53405','[\"*\"]','2026-04-10 01:00:52',NULL,'2026-04-10 00:55:05','2026-04-10 01:00:52'),(13,'App\\Models\\User',1,'auth_token','accb26f7ce6ed292d46fba4e8bd81c0c3e26a86bebdda246fb8cf512c5418cef','[\"*\"]','2026-04-10 01:13:22',NULL,'2026-04-10 01:00:58','2026-04-10 01:13:22'),(14,'App\\Models\\User',1,'auth_token','310e0a03f4739545eb7f8173614389949354eae412685b514fd145de1999ee5d','[\"*\"]','2026-04-10 02:22:21',NULL,'2026-04-10 02:00:34','2026-04-10 02:22:21'),(15,'App\\Models\\User',1,'auth_token','a324f89eabd34398967428efad858ed1b393b0e82c5f59b30317b5e0393d386f','[\"*\"]','2026-04-10 11:40:04',NULL,'2026-04-10 08:02:22','2026-04-10 11:40:04'),(16,'App\\Models\\User',1,'auth_token','518ad701112c4384c094fefb754b326d70d473516f0576c8a7a2cc0c1b502f66','[\"*\"]','2026-04-10 12:10:23',NULL,'2026-04-10 11:40:31','2026-04-10 12:10:23'),(17,'App\\Models\\User',1,'auth_token','e69b7743305fd90ffa52f63ad6172771eb4558018bf098c5c37c3f9be330e00c','[\"*\"]','2026-04-11 12:07:11',NULL,'2026-04-11 10:36:27','2026-04-11 12:07:11'),(18,'App\\Models\\User',1,'auth_token','7c24f3b48ec78cb7f89804e8eba0e16af72c9789343db7712b446f37f2c456a6','[\"*\"]','2026-04-12 12:04:26',NULL,'2026-04-12 11:54:09','2026-04-12 12:04:26'),(19,'App\\Models\\User',1,'auth_token','f96492e02da468c98984626ac161eba4e9ac0d3a37bb734fe7de2dd2987937de','[\"*\"]','2026-04-14 03:17:33',NULL,'2026-04-14 02:22:13','2026-04-14 03:17:33'),(20,'App\\Models\\User',1,'auth_token','890bcb6304031abae3f6dcf3adbb0d10198b974b4f4bd5f053a6245b2e445811','[\"*\"]',NULL,NULL,'2026-04-14 02:22:13','2026-04-14 02:22:13'),(21,'App\\Models\\User',1,'auth_token','2c1ef7c47d72397051d315f652e1d2ebfae7c8017810cdbc57f3345150e75b41','[\"*\"]','2026-04-14 11:36:15',NULL,'2026-04-14 11:34:08','2026-04-14 11:36:15'),(22,'App\\Models\\User',1,'auth_token','8031f22248cb383dda877d839b069352d4be804cc4cf88d5613e79766ecfa828','[\"*\"]','2026-04-15 05:58:46',NULL,'2026-04-15 05:49:22','2026-04-15 05:58:46'),(23,'App\\Models\\User',1,'auth_token','46e11a3da556b06530ef821d1077b7b7bfebd04c78fbca0d96feda05b72b7a37','[\"*\"]','2026-04-15 06:34:21',NULL,'2026-04-15 06:00:19','2026-04-15 06:34:21'),(24,'App\\Models\\User',1,'auth_token','6222eee14bdc32b4ad5aa1ede51c3f7801521675b3745aa00d57b01c35244a8c','[\"*\"]','2026-04-15 13:22:00',NULL,'2026-04-15 11:02:32','2026-04-15 13:22:00'),(25,'App\\Models\\User',1,'auth_token','c3f9121f4b964807cfd56b5f4345198447f6ee480600ff2261a71b122e0a10e1','[\"*\"]','2026-04-16 03:32:08',NULL,'2026-04-16 03:23:23','2026-04-16 03:32:08'),(26,'App\\Models\\User',1,'auth_token','4a255b2a5c45d7aa9a08e1ef85cdc84ac2301d74459c94f0fbc49f05292e939b','[\"*\"]','2026-04-16 09:33:19',NULL,'2026-04-16 07:55:05','2026-04-16 09:33:19'),(27,'App\\Models\\User',1,'auth_token','6ea5a1af1fc182e8434ad248780081d7f0db59d074389c61fd201972dd2cbf1c','[\"*\"]','2026-04-18 13:13:09',NULL,'2026-04-18 11:52:32','2026-04-18 13:13:09'),(28,'App\\Models\\User',1,'auth_token','ebbf5b37fd96ef51dd95c98df73f7fc80f72d520f436263a5e7e5dd46cc9aa0a','[\"*\"]','2026-04-19 12:01:44',NULL,'2026-04-19 03:18:20','2026-04-19 12:01:44'),(29,'App\\Models\\User',1,'auth_token','9f7b6de9da0a9e0af837487cdb2ec9d25da462bf1a40a9f085f1b415a3e709cc','[\"*\"]','2026-04-20 04:06:36',NULL,'2026-04-20 02:38:30','2026-04-20 04:06:36'),(30,'App\\Models\\User',1,'auth_token','6b2f44d1f27827e739f0e7fa86fa6532aff993e7e8cd0e9b9d74761a938ad1e6','[\"*\"]','2026-04-20 12:48:53',NULL,'2026-04-20 04:07:13','2026-04-20 12:48:53'),(31,'App\\Models\\User',1,'auth_token','d67f8ab427404bd9d1f95a69289732ac745964360cccb77e621a41f82b8fba12','[\"*\"]','2026-04-21 12:18:02',NULL,'2026-04-21 11:28:56','2026-04-21 12:18:02'),(32,'App\\Models\\User',1,'auth_token','3c20cb9b0b611132e2a7985bf262bf814a25857d3a1ea94d1c6001d8900cce5e','[\"*\"]','2026-04-22 02:49:36',NULL,'2026-04-21 22:31:57','2026-04-22 02:49:36'),(33,'App\\Models\\User',1,'auth_token','a5f80499a6abf14a6e342a7643967e3746671aa742c6abc5d67fae2295f9bb6a','[\"*\"]','2026-04-22 12:26:29',NULL,'2026-04-22 10:57:46','2026-04-22 12:26:29'),(34,'App\\Models\\User',1,'auth_token','c18bd99ac3b02d195cb6363d74a612c1f16646577f36b8ef95311ce6b1775d50','[\"*\"]','2026-04-23 06:10:49',NULL,'2026-04-23 05:38:09','2026-04-23 06:10:49'),(35,'App\\Models\\User',1,'auth_token','d7bd61e8e011224c4bc09a3eaeebec2ca2d4fea30d396451533ef454198c9702','[\"*\"]','2026-04-23 12:32:46',NULL,'2026-04-23 11:31:00','2026-04-23 12:32:46'),(36,'App\\Models\\User',1,'auth_token','79cdec711e9f89e8a0e5acd83ef7bceda2242051a131534543b80f020c812fad','[\"*\"]','2026-04-24 00:12:41',NULL,'2026-04-23 21:20:27','2026-04-24 00:12:41'),(37,'App\\Models\\User',1,'auth_token','c44c8a83886efd598a359ce64003e6432dd792343e5ebce3bf9805fac8edab84','[\"*\"]','2026-04-24 12:20:01',NULL,'2026-04-24 01:56:41','2026-04-24 12:20:01'),(38,'App\\Models\\User',1,'auth_token','ecc73720b266d04d55ff4eb341066b37c31cb7a74233badf377b958f72fcc6f8','[\"*\"]','2026-04-24 12:50:10',NULL,'2026-04-24 12:41:52','2026-04-24 12:50:10'),(39,'App\\Models\\User',1,'auth_token','0a5806068895e86fb1bcc80a7953b208ba9540309c9c7ec250c2957156e415d7','[\"*\"]','2026-04-25 12:33:28',NULL,'2026-04-25 11:01:33','2026-04-25 12:33:28'),(40,'App\\Models\\User',1,'auth_token','99b3e83711a1f04a8ba052dcab5c60240354bb5c13a6f62529544789be7f7e8b','[\"*\"]','2026-04-26 13:36:04',NULL,'2026-04-26 10:12:34','2026-04-26 13:36:04'),(41,'App\\Models\\User',1,'auth_token','cae95bb77a98a8bdda9faddf7a5b4d79a84c3cf4967d9329da8cba955750a66c','[\"*\"]','2026-04-27 13:12:33',NULL,'2026-04-27 11:02:23','2026-04-27 13:12:33'),(42,'App\\Models\\User',2,'auth_token','fa4ddbf4d6d9521c90a189aebd0c1acb723e1b3bbfa94aa94f0f1945c46ba95c','[\"*\"]','2026-04-27 13:38:18',NULL,'2026-04-27 13:12:44','2026-04-27 13:38:18'),(43,'App\\Models\\User',2,'auth_token','66c3a6708df4fa5bb79b55ac77021e2c800a7f2b0230fd4e147c5fcce7d65fa7','[\"*\"]','2026-04-28 13:13:01',NULL,'2026-04-28 06:19:20','2026-04-28 13:13:01'),(44,'App\\Models\\User',2,'auth_token','f04dd3890d4b67ab3b0d0e595df199e0a6127b0cd50290e2bd78ceea4d85cc31','[\"*\"]','2026-04-29 04:12:02',NULL,'2026-04-29 03:00:20','2026-04-29 04:12:02'),(45,'App\\Models\\User',2,'Mobile App','e92ff26fbfd0be648e4ba7fd30bed8431c4fc6bca074f6d4dd122a9a776758ab','[\"*\"]',NULL,NULL,'2026-04-29 03:22:36','2026-04-29 03:22:36');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_serials`
--

DROP TABLE IF EXISTS `product_serials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_serials` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `serial_number` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('available','sold','returned','damaged') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'available',
  `branch_id` bigint unsigned DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_serials_serial_number_unique` (`serial_number`),
  KEY `product_serials_product_id_foreign` (`product_id`),
  KEY `product_serials_variant_id_foreign` (`variant_id`),
  KEY `product_serials_branch_id_foreign` (`branch_id`),
  CONSTRAINT `product_serials_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `product_serials_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_serials_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_serials`
--

LOCK TABLES `product_serials` WRITE;
/*!40000 ALTER TABLE `product_serials` DISABLE KEYS */;
INSERT INTO `product_serials` VALUES (1,1,2,'356789012345671','available',1,NULL,'2026-04-08 10:06:51','2026-04-08 10:06:51',NULL),(2,2,NULL,'356789012345675','available',2,NULL,'2026-04-08 10:10:16','2026-04-08 10:10:16',NULL);
/*!40000 ALTER TABLE `product_serials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_variants` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `barcode` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cost_price` decimal(15,4) NOT NULL,
  `selling_price` decimal(15,4) NOT NULL,
  `wholesale_price` decimal(15,4) DEFAULT NULL,
  `stock_qty` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `alert_qty` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_variants_sku_unique` (`sku`),
  UNIQUE KEY `product_variants_barcode_unique` (`barcode`),
  KEY `product_variants_product_id_foreign` (`product_id`),
  CONSTRAINT `product_variants_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES (1,1,'Black - 6GB RAM / 128GB','SAM-A15-BLK-128','8801111111111',15000.0000,18000.0000,17000.0000,8.0000,0.0000,'uploads/variants/1775644550_69d62f86e8dc7.jpg',0,1,'2026-04-08 04:35:51','2026-04-08 09:41:12',NULL),(2,1,'Blue - 6GB RAM / 128GB','SAM-A15-BLU-128','8802222222222',15000.0000,18200.0000,17000.0000,10.0000,0.0000,'uploads/variants/1775644650_69d62fea0c4fb.jpg',0,1,'2026-04-08 04:37:30','2026-04-15 12:26:22',NULL),(3,4,'Size 40 - Black','NIKE-AM-40-BLK','6701111111111',4000.0000,5500.0000,5400.0000,12.0000,0.0000,'uploads/variants/1775644801_69d63081a3974.jpg',0,1,'2026-04-08 04:40:01','2026-04-08 09:40:41',NULL),(4,4,'Size 42 - White','NIKE-AM-42-WHT','6702222222222',4000.0000,5600.0000,5400.0000,10.0000,0.0000,'uploads/variants/1775644890_69d630dae5033.jpg',0,1,'2026-04-08 04:41:30','2026-04-23 11:52:08',NULL),(5,5,'Red - XL','TS-RED-XL','5601111111111',500.0000,800.0000,700.0000,20.0000,0.0000,'uploads/variants/1775645013_69d631550424b.jpg',0,1,'2026-04-08 04:43:33','2026-04-08 09:40:08',NULL),(6,17,'1L','WB-1L-001','4501234567845',30.0000,40.0000,35.0000,13.0000,0.0000,'uploads/variants/1775750982_69d7cf4684633.jpg',0,1,'2026-04-09 10:09:29','2026-04-22 01:12:28',NULL);
/*!40000 ALTER TABLE `product_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `barcode` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` bigint unsigned NOT NULL,
  `brand_id` bigint unsigned DEFAULT NULL,
  `unit_id` bigint unsigned NOT NULL,
  `cost_price` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `selling_price` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `wholesale_price` decimal(15,4) DEFAULT NULL,
  `stock_qty` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `alert_qty` decimal(15,4) NOT NULL DEFAULT '10.0000',
  `has_variants` tinyint(1) NOT NULL DEFAULT '0',
  `allow_negative_stock` tinyint(1) NOT NULL DEFAULT '0',
  `track_serial` tinyint(1) NOT NULL DEFAULT '0',
  `is_service` tinyint(1) NOT NULL DEFAULT '0',
  `featured_image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` longtext COLLATE utf8mb4_unicode_ci,
  `note` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `expiry_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_slug_unique` (`slug`),
  UNIQUE KEY `products_sku_unique` (`sku`),
  UNIQUE KEY `products_barcode_unique` (`barcode`),
  KEY `products_category_id_foreign` (`category_id`),
  KEY `products_brand_id_foreign` (`brand_id`),
  KEY `products_unit_id_foreign` (`unit_id`),
  CONSTRAINT `products_brand_id_foreign` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL,
  CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  CONSTRAINT `products_unit_id_foreign` FOREIGN KEY (`unit_id`) REFERENCES `units` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'Samsung Galaxy A15','samsung-galaxy-a15-1775640951','SAM-A15-001','8806095361234',1,1,4,0.0000,0.0000,NULL,-2.0000,10.0000,1,0,1,0,'uploads/products/1775640972_69d6218c81abc.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2029-10-20','2026-04-08 03:35:51','2026-04-22 11:26:48',NULL),(2,'iPhone 13','iphone-13-1775641124','APP-IP13-002','8901234567891',1,2,4,70000.0000,78000.0000,76000.0000,8.0000,10.0000,0,0,1,1,'uploads/products/1775641124_69d622249c863.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2028-11-12','2026-04-08 03:38:44','2026-04-22 11:19:05',NULL),(3,'Dell Inspiron 15','dell-inspiron-15-1775641291','DEL-INSP15-003','7801234567892',3,5,4,55000.0000,62000.0000,61000.0000,5.0000,10.0000,0,0,1,1,'uploads/products/1775641291_69d622cbbb5a5.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2028-12-12','2026-04-08 03:41:31','2026-04-22 11:19:05',NULL),(4,'Nike Air Max Shoes','nike-air-max-shoes-1775641452','NIKE-AM-004','6701234567893',5,3,4,0.0000,0.0000,NULL,-2.0000,10.0000,1,0,1,1,'uploads/products/1775641452_69d6236c4dcc4.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2027-02-05','2026-04-08 03:44:12','2026-04-23 11:51:46',NULL),(5,'Men\'s Cotton T-Shirt','mens-cotton-t-shirt-1775641663','ZARA-TS-005','5601234567894',5,10,4,0.0000,0.0000,NULL,-1.0000,10.0000,1,0,1,1,'uploads/products/1775641663_69d6243f49011.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2026-12-11','2026-04-08 03:47:43','2026-04-22 11:26:48',NULL),(6,'Xiaomi Power Bank 20000mAh','xiaomi-power-bank-20000mah-1775641767','MI-PB-006','4501234567895',1,7,4,1200.0000,1600.0000,1500.0000,44.0000,10.0000,0,0,1,0,'uploads/products/1775641767_69d624a7c9188.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in normal temperature',1,'2039-02-05','2026-04-08 03:49:27','2026-04-20 06:03:31',NULL),(9,'Sample T-Shirt','sample-t-shirt-69d68e559a98f','TSHIRT-001','123456789',5,10,4,500.0000,800.0000,NULL,50.0000,10.0000,0,0,0,0,NULL,NULL,NULL,1,NULL,'2026-04-08 11:20:21','2026-04-08 11:21:10','2026-04-08 11:21:10'),(10,'Wireless Mouse','wireless-mouse-69d68e55a34b5','LOGI-M-01',NULL,1,11,4,300.0000,550.0000,NULL,100.0000,20.0000,0,0,0,0,NULL,NULL,NULL,1,NULL,'2026-04-08 11:20:21','2026-04-08 11:21:20','2026-04-08 11:21:20'),(11,'Smart Watch','smart-watch-69d68eaf00dde','SM-W-001','5601111444555',1,7,4,1200.0000,1800.0000,1500.0000,39.0000,10.0000,0,0,1,0,'uploads/products/1775750793_69d7ce89cc2d5.jpg',NULL,'Keep in care',1,'2027-04-22','2026-04-08 11:21:51','2026-04-20 05:16:22',NULL),(12,'Bluetooth Speaker','bluetooth-speaker-69d68eaf0754b','BS-001','4501234567867',1,12,4,1500.0000,2200.0000,2000.0000,34.0000,8.0000,0,0,1,0,'uploads/products/1775669439_69d690bfe6d7f.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2029-05-05','2026-04-08 11:21:51','2026-04-20 05:16:22',NULL),(13,'Office Chair','office-chair-69d68eaf0af6a','CHA-001','8806095361987',8,13,4,3000.0000,4500.0000,4000.0000,20.0000,5.0000,0,0,1,1,'uploads/products/1775749462_69d7c956ec195.jpg',NULL,'Keep in care',1,'2027-04-22','2026-04-08 11:21:51','2026-04-09 09:44:23',NULL),(14,'LED Monitor 22\"','led-monitor-22-69d68eaf0cb55','LED-22-001','88060953612367',1,1,4,8000.0000,9500.0000,9000.0000,13.0000,5.0000,0,0,1,1,'uploads/products/1775749339_69d7c8db1ad9e.jpg',NULL,'Keep in care',1,'2027-03-31','2026-04-08 11:21:51','2026-04-25 11:05:24',NULL),(15,'USB Keyboard','usb-keyboard-69d68eaf0e7f6','SKU-KRSB0J','8806095361257',1,11,4,500.0000,900.0000,600.0000,59.0000,15.0000,0,0,1,1,'uploads/products/1775669337_69d69059e8ab2.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2034-04-04','2026-04-08 11:21:51','2026-04-25 11:05:24',NULL),(16,'Men Jeans Pant','men-jeans-pant-69d68eaf1012c','SKU-NTUTMK','8806095361233',5,10,4,1000.0000,1800.0000,1500.0000,41.0000,10.0000,0,0,1,1,'uploads/products/1775669188_69d68fc47be68.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2028-11-12','2026-04-08 11:21:51','2026-04-23 11:44:49',NULL),(17,'Water Bottle 1L','water-bottle-1l-69d68eaf127d0','SKU-I25JET','45012345671223',9,14,4,0.0000,0.0000,35.0000,-2.0000,20.0000,1,0,1,1,'uploads/products/1775669082_69d68f5a5b8ab.jpg','High-quality and reliable product designed for everyday use, ensuring durability, efficiency, and great value.','Keep in care',1,'2027-02-05','2026-04-08 11:21:51','2026-04-22 00:20:23',NULL),(18,'Mouse','mouse-1775805050','MP-002','56011111125673',1,6,4,300.0000,500.0000,400.0000,15.0000,10.0000,0,0,1,1,'uploads/products/1775805148_69d8a2dc97bdc.jpg','Test','Keep in care',1,'2028-04-21','2026-04-10 01:10:50','2026-04-10 02:17:21','2026-04-10 02:17:21'),(19,'asdasd','asdasd-1775808995','sads','sadas',3,13,5,333323.0000,232323232.0000,3343.0000,323232.0000,10.0000,0,0,1,1,'uploads/products/1775808995_69d8b1e323e4e.jpg','233','dd',1,NULL,'2026-04-10 02:16:35','2026-04-10 02:16:56','2026-04-10 02:16:56');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proforma_invoice_items`
--

DROP TABLE IF EXISTS `proforma_invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proforma_invoice_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `proforma_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_price` decimal(15,4) NOT NULL,
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(15,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `proforma_invoice_items_proforma_id_foreign` (`proforma_id`),
  KEY `proforma_invoice_items_product_id_foreign` (`product_id`),
  KEY `proforma_invoice_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `proforma_invoice_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `proforma_invoice_items_proforma_id_foreign` FOREIGN KEY (`proforma_id`) REFERENCES `proforma_invoices` (`id`) ON DELETE CASCADE,
  CONSTRAINT `proforma_invoice_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proforma_invoice_items`
--

LOCK TABLES `proforma_invoice_items` WRITE;
/*!40000 ALTER TABLE `proforma_invoice_items` DISABLE KEYS */;
INSERT INTO `proforma_invoice_items` VALUES (1,1,2,NULL,'iPhone 13',1.0000,78000.0000,1000.00,77000.00,'2026-04-16 07:56:59','2026-04-16 07:56:59'),(2,1,5,5,'Men\'s Cotton T-Shirt - Red - XL',1.0000,800.0000,0.00,800.00,'2026-04-16 07:56:59','2026-04-16 07:56:59'),(3,2,6,NULL,'Xiaomi Power Bank 20000mAh',1.0000,1600.0000,0.00,1600.00,'2026-04-16 07:57:52','2026-04-16 07:57:52'),(4,2,3,NULL,'Dell Inspiron 15',1.0000,62000.0000,0.00,62000.00,'2026-04-16 07:57:52','2026-04-16 07:57:52');
/*!40000 ALTER TABLE `proforma_invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proforma_invoices`
--

DROP TABLE IF EXISTS `proforma_invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proforma_invoices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `proforma_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` bigint unsigned DEFAULT NULL,
  `user_id` bigint unsigned NOT NULL,
  `issue_date` date NOT NULL,
  `expiry_date` date DEFAULT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `discount_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tax_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `shipping_cost` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(15,2) NOT NULL,
  `status` enum('draft','sent','accepted','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `proforma_invoices_proforma_no_unique` (`proforma_no`),
  KEY `proforma_invoices_customer_id_foreign` (`customer_id`),
  KEY `proforma_invoices_user_id_foreign` (`user_id`),
  CONSTRAINT `proforma_invoices_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `proforma_invoices_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proforma_invoices`
--

LOCK TABLES `proforma_invoices` WRITE;
/*!40000 ALTER TABLE `proforma_invoices` DISABLE KEYS */;
INSERT INTO `proforma_invoices` VALUES (1,'PRO-2026-0001',1,1,'2026-04-16','2026-12-22',77800.00,100.00,100.00,1000.00,78800.00,'accepted','Deliver in time','2026-04-16 07:56:59','2026-04-16 08:22:19',NULL),(2,'PRO-2026-0002',2,1,'2026-04-16','2026-12-22',63600.00,1000.00,100.00,200.00,62900.00,'draft','Deliver in time','2026-04-16 07:57:52','2026-04-16 07:57:52',NULL);
/*!40000 ALTER TABLE `proforma_invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_items`
--

DROP TABLE IF EXISTS `purchase_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `purchase_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_cost` decimal(15,4) NOT NULL,
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(15,2) NOT NULL,
  `expiry_date` date DEFAULT NULL,
  `batch_no` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_items_purchase_id_foreign` (`purchase_id`),
  KEY `purchase_items_product_id_foreign` (`product_id`),
  KEY `purchase_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `purchase_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `purchase_items_purchase_id_foreign` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_items`
--

LOCK TABLES `purchase_items` WRITE;
/*!40000 ALTER TABLE `purchase_items` DISABLE KEYS */;
INSERT INTO `purchase_items` VALUES (3,2,1,1,5.0000,15000.0000,0.00,75000.00,NULL,NULL,'2026-04-10 10:11:07','2026-04-10 10:11:07',NULL),(4,2,3,NULL,1.0000,55000.0000,0.00,55000.00,NULL,NULL,'2026-04-10 10:11:07','2026-04-10 10:11:07',NULL),(9,1,2,NULL,2.0000,70000.0000,2000.00,138000.00,NULL,NULL,'2026-04-11 11:44:38','2026-04-11 11:44:38',NULL),(10,1,3,NULL,5.0000,55000.0000,3000.00,272000.00,NULL,NULL,'2026-04-11 11:44:38','2026-04-11 11:44:38',NULL),(11,3,1,2,3.0000,15000.0000,0.00,45000.00,NULL,NULL,'2026-04-20 12:30:18','2026-04-20 12:30:18',NULL),(12,4,1,1,5.0000,15000.0000,0.00,75000.00,NULL,NULL,'2026-04-22 11:13:21','2026-04-22 11:13:21',NULL),(13,5,3,NULL,2.0000,55000.0000,0.00,110000.00,NULL,NULL,'2026-04-22 11:14:45','2026-04-22 11:14:45',NULL);
/*!40000 ALTER TABLE `purchase_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_payments`
--

DROP TABLE IF EXISTS `purchase_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `purchase_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `payment_method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_date` date NOT NULL,
  `reference` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_payments_purchase_id_foreign` (`purchase_id`),
  KEY `purchase_payments_user_id_foreign` (`user_id`),
  CONSTRAINT `purchase_payments_purchase_id_foreign` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_payments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_payments`
--

LOCK TABLES `purchase_payments` WRITE;
/*!40000 ALTER TABLE `purchase_payments` DISABLE KEYS */;
INSERT INTO `purchase_payments` VALUES (1,1,1,10300.00,'cash','2026-04-10','DP-12344547555',NULL,'2026-04-10 08:58:29','2026-04-10 08:58:29',NULL),(6,2,1,6500.00,'cash','2026-04-10','DP-12344547',NULL,'2026-04-10 10:22:38','2026-04-10 10:22:38',NULL),(7,3,1,44000.00,'cash','2026-04-10','Initial Payment','Paid while creating purchase','2026-04-10 10:40:07','2026-04-10 10:40:07',NULL),(8,3,1,350.00,'cash','2026-04-10','DP-1234454767',NULL,'2026-04-10 11:00:11','2026-04-10 11:00:11',NULL),(9,4,1,70000.00,'cash','2026-04-22','Initial Payment','Paid while creating purchase','2026-04-22 11:13:21','2026-04-22 11:13:21',NULL),(10,5,1,100000.00,'cash','2026-04-22','Initial Payment','Paid while creating purchase','2026-04-22 11:14:45','2026-04-22 11:14:45',NULL),(11,4,1,4100.00,'cash','2026-04-22','DP-12344547555',NULL,'2026-04-22 11:15:55','2026-04-22 11:15:55',NULL);
/*!40000 ALTER TABLE `purchase_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_return_items`
--

DROP TABLE IF EXISTS `purchase_return_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_return_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `return_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_cost` decimal(15,4) NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_return_items_return_id_foreign` (`return_id`),
  KEY `purchase_return_items_product_id_foreign` (`product_id`),
  KEY `purchase_return_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `purchase_return_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `purchase_return_items_return_id_foreign` FOREIGN KEY (`return_id`) REFERENCES `purchase_returns` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_return_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_return_items`
--

LOCK TABLES `purchase_return_items` WRITE;
/*!40000 ALTER TABLE `purchase_return_items` DISABLE KEYS */;
INSERT INTO `purchase_return_items` VALUES (1,1,3,NULL,1.0000,55000.0000,55000.00,'2026-04-10 09:00:05','2026-04-10 09:00:05',NULL),(2,2,3,NULL,2.0000,55000.0000,110000.00,'2026-04-10 09:17:26','2026-04-10 09:17:26',NULL);
/*!40000 ALTER TABLE `purchase_return_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_returns`
--

DROP TABLE IF EXISTS `purchase_returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_returns` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `purchase_id` bigint unsigned NOT NULL,
  `supplier_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `return_date` date NOT NULL,
  `total_amount` decimal(15,2) NOT NULL,
  `status` enum('pending','completed','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'completed',
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchase_returns_reference_no_unique` (`reference_no`),
  KEY `purchase_returns_purchase_id_foreign` (`purchase_id`),
  KEY `purchase_returns_supplier_id_foreign` (`supplier_id`),
  KEY `purchase_returns_user_id_foreign` (`user_id`),
  CONSTRAINT `purchase_returns_purchase_id_foreign` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`),
  CONSTRAINT `purchase_returns_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`),
  CONSTRAINT `purchase_returns_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_returns`
--

LOCK TABLES `purchase_returns` WRITE;
/*!40000 ALTER TABLE `purchase_returns` DISABLE KEYS */;
INSERT INTO `purchase_returns` VALUES (1,'PRN-HM6XQT',1,1,1,'2026-04-10',55000.00,'completed','Damaged products','2026-04-10 09:00:05','2026-04-10 09:00:05',NULL),(2,'PRN-KX2GDM',1,1,1,'2026-04-10',110000.00,'completed',NULL,'2026-04-10 09:17:26','2026-04-10 09:17:26',NULL);
/*!40000 ALTER TABLE `purchase_returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchases`
--

DROP TABLE IF EXISTS `purchases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchases` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `supplier_id` bigint unsigned NOT NULL,
  `branch_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `purchase_date` date NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `discount_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tax_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `shipping_cost` decimal(15,2) NOT NULL DEFAULT '0.00',
  `other_charges` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(15,2) NOT NULL,
  `paid_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `due_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `status` enum('received','partial','ordered','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'received',
  `payment_status` enum('paid','partial','unpaid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'unpaid',
  `note` text COLLATE utf8mb4_unicode_ci,
  `attachment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchases_reference_no_unique` (`reference_no`),
  KEY `purchases_supplier_id_foreign` (`supplier_id`),
  KEY `purchases_branch_id_foreign` (`branch_id`),
  KEY `purchases_user_id_foreign` (`user_id`),
  CONSTRAINT `purchases_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `purchases_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`),
  CONSTRAINT `purchases_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchases`
--

LOCK TABLES `purchases` WRITE;
/*!40000 ALTER TABLE `purchases` DISABLE KEYS */;
INSERT INTO `purchases` VALUES (1,'PO-000001',1,1,1,'2026-04-10',410000.00,2000.00,1000.00,1000.00,300.00,410300.00,410300.00,0.00,'received','paid','Deliver in time. Keep the Product carefully.',NULL,'2026-04-10 02:22:03','2026-04-11 11:44:38',NULL),(2,'PO-000002',3,1,1,'2026-04-10',130000.00,5000.00,1000.00,200.00,300.00,126500.00,126500.00,0.00,'ordered','paid','Deliver in time',NULL,'2026-04-10 10:11:08','2026-04-10 10:22:38',NULL),(3,'PO-000003',3,1,1,'2026-04-10',45000.00,1000.00,200.00,100.00,50.00,44350.00,44350.00,0.00,'ordered','paid','Deliver in time',NULL,'2026-04-10 10:40:07','2026-04-20 12:30:18',NULL),(4,'PO-000005',1,1,1,'2026-04-22',75000.00,1000.00,0.00,100.00,0.00,74100.00,74100.00,0.00,'ordered','paid','Deliver in time',NULL,'2026-04-22 11:13:21','2026-04-22 11:15:55',NULL),(5,'PO-000006',3,1,1,'2026-04-22',110000.00,1000.00,0.00,100.00,0.00,109100.00,100000.00,9100.00,'received','partial','Deliver in time',NULL,'2026-04-22 11:14:45','2026-04-22 11:14:45',NULL);
/*!40000 ALTER TABLE `purchases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation_items`
--

DROP TABLE IF EXISTS `quotation_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quotation_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `quotation_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_price` decimal(15,4) NOT NULL,
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(15,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `quotation_items_quotation_id_foreign` (`quotation_id`),
  KEY `quotation_items_product_id_foreign` (`product_id`),
  KEY `quotation_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `quotation_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `quotation_items_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `quotation_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_items`
--

LOCK TABLES `quotation_items` WRITE;
/*!40000 ALTER TABLE `quotation_items` DISABLE KEYS */;
INSERT INTO `quotation_items` VALUES (1,1,2,NULL,'iPhone 13',1.0000,78000.0000,0.00,78000.00,'2026-04-15 13:21:57','2026-04-15 13:21:57'),(2,1,3,NULL,'Dell Inspiron 15',1.0000,62000.0000,0.00,62000.00,'2026-04-15 13:21:57','2026-04-15 13:21:57');
/*!40000 ALTER TABLE `quotation_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotations`
--

DROP TABLE IF EXISTS `quotations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quotations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `quotation_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` bigint unsigned DEFAULT NULL,
  `user_id` bigint unsigned NOT NULL,
  `quotation_date` date NOT NULL,
  `expiry_date` date DEFAULT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `discount_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tax_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(15,2) NOT NULL,
  `status` enum('pending','sent','accepted','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `quotations_quotation_no_unique` (`quotation_no`),
  KEY `quotations_customer_id_foreign` (`customer_id`),
  KEY `quotations_user_id_foreign` (`user_id`),
  CONSTRAINT `quotations_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotations_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotations`
--

LOCK TABLES `quotations` WRITE;
/*!40000 ALTER TABLE `quotations` DISABLE KEYS */;
INSERT INTO `quotations` VALUES (1,'QTN-2026-0001',NULL,1,'2026-04-15','2026-06-22',140000.00,1000.00,100.00,139100.00,'accepted','2month','2026-04-15 13:21:57','2026-04-16 08:21:54',NULL);
/*!40000 ALTER TABLE `quotations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_has_permissions`
--

DROP TABLE IF EXISTS `role_has_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_has_permissions` (
  `permission_id` bigint unsigned NOT NULL,
  `role_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`permission_id`,`role_id`),
  KEY `role_has_permissions_role_id_foreign` (`role_id`),
  CONSTRAINT `role_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_has_permissions_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_has_permissions`
--

LOCK TABLES `role_has_permissions` WRITE;
/*!40000 ALTER TABLE `role_has_permissions` DISABLE KEYS */;
INSERT INTO `role_has_permissions` VALUES (1,2),(2,2),(4,2),(5,2),(1,3),(2,3);
/*!40000 ALTER TABLE `role_has_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guard_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_name_guard_name_unique` (`name`,`guard_name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Super Admin','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(2,'Manager','web','2026-04-27 12:34:26','2026-04-27 12:34:26'),(3,'Cashier','web','2026-04-27 12:34:26','2026-04-27 12:34:26');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_adjustments`
--

DROP TABLE IF EXISTS `salary_adjustments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary_adjustments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `type` enum('bonus','deduction') COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `date` date NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `salary_adjustments_employee_id_foreign` (`employee_id`),
  CONSTRAINT `salary_adjustments_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_adjustments`
--

LOCK TABLES `salary_adjustments` WRITE;
/*!40000 ALTER TABLE `salary_adjustments` DISABLE KEYS */;
INSERT INTO `salary_adjustments` VALUES (1,5,'bonus',2000.00,'2026-04-25','Hard work Bonus','2026-04-25 12:13:54','2026-04-25 12:13:54'),(2,4,'deduction',1000.00,'2026-04-25','Mis behave','2026-04-25 12:14:45','2026-04-25 12:14:45');
/*!40000 ALTER TABLE `salary_adjustments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_items`
--

DROP TABLE IF EXISTS `sale_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `sale_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_price` decimal(15,4) NOT NULL,
  `cost_price` decimal(15,4) NOT NULL,
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount_type` enum('fixed','percentage') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'fixed',
  `tax_rate` decimal(8,4) NOT NULL DEFAULT '0.0000',
  `tax_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(15,2) NOT NULL,
  `profit` decimal(15,2) NOT NULL DEFAULT '0.00',
  `serial_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sale_items_sale_id_foreign` (`sale_id`),
  KEY `sale_items_product_id_foreign` (`product_id`),
  KEY `sale_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `sale_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `sale_items_sale_id_foreign` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sale_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_items`
--

LOCK TABLES `sale_items` WRITE;
/*!40000 ALTER TABLE `sale_items` DISABLE KEYS */;
INSERT INTO `sale_items` VALUES (1,1,1,2,'Samsung Galaxy A15 - Blue - 6GB RAM / 128GB',1.0000,18200.0000,15000.0000,100.00,'fixed',0.0000,0.00,18100.00,3100.00,NULL,'2026-04-15 05:50:55','2026-04-15 12:25:50','2026-04-15 12:25:50'),(2,1,3,NULL,'Dell Inspiron 15',1.0000,62000.0000,55000.0000,1000.00,'fixed',0.0000,0.00,61000.00,6000.00,NULL,'2026-04-15 05:50:55','2026-04-15 12:25:50','2026-04-15 12:25:50'),(3,1,1,2,'Samsung Galaxy A15 - Blue - 6GB RAM / 128GB',1.0000,18200.0000,15000.0000,100.00,'fixed',0.0000,0.00,18100.00,3100.00,NULL,'2026-04-15 12:25:50','2026-04-15 12:25:50',NULL),(4,1,3,NULL,'Dell Inspiron 15',1.0000,62000.0000,55000.0000,1000.00,'fixed',0.0000,0.00,61000.00,6000.00,NULL,'2026-04-15 12:25:50','2026-04-15 12:25:50',NULL),(5,2,2,NULL,'iPhone 13',1.0000,78000.0000,70000.0000,0.00,'fixed',0.0000,0.00,78000.00,8000.00,NULL,'2026-04-16 08:40:37','2026-04-16 08:40:37',NULL),(6,2,3,NULL,'Dell Inspiron 15',1.0000,62000.0000,55000.0000,0.00,'fixed',0.0000,0.00,62000.00,7000.00,NULL,'2026-04-16 08:40:37','2026-04-16 08:40:37',NULL),(7,3,11,NULL,'Smart Watch',1.0000,1800.0000,1200.0000,100.00,'fixed',0.0000,0.00,1700.00,500.00,NULL,'2026-04-20 05:16:22','2026-04-20 05:16:22',NULL),(8,3,12,NULL,'Bluetooth Speaker',1.0000,2200.0000,1500.0000,100.00,'fixed',0.0000,0.00,2100.00,600.00,NULL,'2026-04-20 05:16:22','2026-04-20 05:16:22',NULL),(9,4,6,NULL,'Xiaomi Power Bank 20000mAh',1.0000,1600.0000,1200.0000,0.00,'fixed',0.0000,0.00,1600.00,400.00,NULL,'2026-04-20 06:03:31','2026-04-20 06:03:31',NULL),(10,5,2,NULL,'iPhone 13',1.0000,78000.0000,70000.0000,0.00,'fixed',0.0000,0.00,78000.00,8000.00,NULL,'2026-04-20 06:06:47','2026-04-20 06:06:47',NULL),(11,6,16,NULL,'Men Jeans Pant',1.0000,1800.0000,1000.0000,0.00,'fixed',0.0000,0.00,1800.00,800.00,NULL,'2026-04-21 11:59:18','2026-04-21 11:59:18',NULL),(12,6,14,NULL,'LED Monitor 22\"',1.0000,9500.0000,8000.0000,0.00,'fixed',0.0000,0.00,9500.00,1500.00,NULL,'2026-04-21 11:59:18','2026-04-21 11:59:18',NULL),(13,9,17,6,'Water Bottle 1L (1L)',1.0000,40.0000,30.0000,0.00,'fixed',0.0000,0.00,40.00,10.00,NULL,'2026-04-22 00:03:23','2026-04-22 00:03:23',NULL),(14,9,16,NULL,'Men Jeans Pant',1.0000,1800.0000,1000.0000,0.00,'fixed',0.0000,0.00,1800.00,800.00,NULL,'2026-04-22 00:03:23','2026-04-22 00:03:23',NULL),(15,10,17,6,'Water Bottle 1L (1L)',1.0000,40.0000,30.0000,0.00,'fixed',0.0000,0.00,40.00,10.00,NULL,'2026-04-22 00:20:23','2026-04-22 00:20:23',NULL),(16,10,16,NULL,'Men Jeans Pant',1.0000,1800.0000,1000.0000,0.00,'fixed',0.0000,0.00,1800.00,800.00,NULL,'2026-04-22 00:20:23','2026-04-22 00:20:23',NULL),(17,11,3,NULL,'Dell Inspiron 15',5.0000,62000.0000,55000.0000,0.00,'fixed',0.0000,0.00,310000.00,35000.00,NULL,'2026-04-22 11:19:05','2026-04-22 11:19:05',NULL),(18,11,2,NULL,'iPhone 13',2.0000,78000.0000,70000.0000,0.00,'fixed',0.0000,0.00,156000.00,16000.00,NULL,'2026-04-22 11:19:05','2026-04-22 11:19:05',NULL),(19,12,1,1,'Samsung Galaxy A15 - Black - 6GB RAM / 128GB',1.0000,18000.0000,15000.0000,0.00,'fixed',0.0000,0.00,18000.00,3000.00,NULL,'2026-04-22 11:26:48','2026-04-22 11:26:48',NULL),(20,12,4,3,'Nike Air Max Shoes - Size 40 - Black',1.0000,5500.0000,4000.0000,0.00,'fixed',0.0000,0.00,5500.00,1500.00,NULL,'2026-04-22 11:26:48','2026-04-22 11:26:48',NULL),(21,12,5,5,'Men\'s Cotton T-Shirt - Red - XL',1.0000,800.0000,500.0000,0.00,'fixed',0.0000,0.00,800.00,300.00,NULL,'2026-04-22 11:26:48','2026-04-22 11:26:48',NULL),(22,13,16,NULL,'Men Jeans Pant',1.0000,1800.0000,1000.0000,0.00,'fixed',0.0000,0.00,1800.00,800.00,NULL,'2026-04-23 11:44:49','2026-04-23 11:44:49',NULL),(23,14,4,4,'Nike Air Max Shoes - Size 42 - White',1.0000,5600.0000,4000.0000,0.00,'fixed',0.0000,0.00,5600.00,1600.00,NULL,'2026-04-23 11:51:46','2026-04-23 11:52:08','2026-04-23 11:52:08'),(24,16,15,NULL,'USB Keyboard',1.0000,900.0000,500.0000,0.00,'fixed',0.0000,0.00,900.00,400.00,NULL,'2026-04-25 11:05:24','2026-04-25 11:05:24',NULL),(25,16,14,NULL,'LED Monitor 22\"',1.0000,9500.0000,8000.0000,0.00,'fixed',0.0000,0.00,9500.00,1500.00,NULL,'2026-04-25 11:05:24','2026-04-25 11:05:24',NULL);
/*!40000 ALTER TABLE `sale_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_payments`
--

DROP TABLE IF EXISTS `sale_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `sale_id` bigint unsigned NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reference` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` timestamp NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sale_payments_sale_id_foreign` (`sale_id`),
  CONSTRAINT `sale_payments_sale_id_foreign` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_payments`
--

LOCK TABLES `sale_payments` WRITE;
/*!40000 ALTER TABLE `sale_payments` DISABLE KEYS */;
INSERT INTO `sale_payments` VALUES (1,1,78000.00,'cash',NULL,'2026-04-15 05:50:55','Initial payment at POS','2026-04-15 05:50:55','2026-04-15 05:50:55',NULL),(2,1,300.00,'cash','DC-12344547','2026-04-15 06:34:10','Paid','2026-04-15 06:34:10','2026-04-15 06:34:10',NULL),(3,2,130000.00,'cash',NULL,'2026-04-16 08:40:37','Initial payment at POS','2026-04-16 08:40:37','2026-04-16 08:40:37',NULL),(4,3,3900.00,'cash',NULL,'2026-04-20 05:16:22','Initial payment at POS','2026-04-20 05:16:22','2026-04-20 05:16:22',NULL),(5,4,1600.00,'cash',NULL,'2026-04-20 06:03:31','Initial payment at POS','2026-04-20 06:03:31','2026-04-20 06:03:31',NULL),(6,5,77000.00,'cash',NULL,'2026-04-20 06:06:47','Initial payment at POS','2026-04-20 06:06:47','2026-04-20 06:06:47',NULL),(7,6,22200.00,'card',NULL,'2026-04-21 11:59:18','Initial payment at POS','2026-04-21 11:59:18','2026-04-21 11:59:18',NULL),(8,9,1840.00,'mobile_banking',NULL,'2026-04-22 00:03:24','Initial payment at POS','2026-04-22 00:03:24','2026-04-22 00:03:24',NULL),(9,10,1840.00,'card',NULL,'2026-04-22 00:20:23','Initial payment at POS','2026-04-22 00:20:23','2026-04-22 00:20:23',NULL),(10,2,9100.00,'cash',NULL,'2026-04-22 11:09:44',NULL,'2026-04-22 11:09:44','2026-04-22 11:09:44',NULL),(11,11,465000.00,'cash',NULL,'2026-04-22 11:19:05','Initial payment at POS','2026-04-22 11:19:05','2026-04-22 11:19:05',NULL),(12,12,20000.00,'cash',NULL,'2026-04-22 11:26:48','Initial payment at POS','2026-04-22 11:26:48','2026-04-22 11:26:48',NULL),(13,13,1530.00,'card',NULL,'2026-04-23 11:44:49','Initial payment at POS','2026-04-23 11:44:49','2026-04-23 11:44:49',NULL),(14,16,10400.00,'cash',NULL,'2026-04-25 11:05:24','Initial payment at POS','2026-04-25 11:05:24','2026-04-25 11:05:24',NULL);
/*!40000 ALTER TABLE `sale_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_return_items`
--

DROP TABLE IF EXISTS `sale_return_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_return_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `return_id` bigint unsigned NOT NULL,
  `sale_item_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `unit_price` decimal(15,4) NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `restock` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sale_return_items_return_id_foreign` (`return_id`),
  KEY `sale_return_items_sale_item_id_foreign` (`sale_item_id`),
  KEY `sale_return_items_product_id_foreign` (`product_id`),
  KEY `sale_return_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `sale_return_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `sale_return_items_return_id_foreign` FOREIGN KEY (`return_id`) REFERENCES `sale_returns` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sale_return_items_sale_item_id_foreign` FOREIGN KEY (`sale_item_id`) REFERENCES `sale_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sale_return_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_return_items`
--

LOCK TABLES `sale_return_items` WRITE;
/*!40000 ALTER TABLE `sale_return_items` DISABLE KEYS */;
INSERT INTO `sale_return_items` VALUES (1,1,1,1,2,1.0000,18200.0000,18200.00,1,'2026-04-15 11:37:12','2026-04-15 11:37:12',NULL),(2,2,3,1,2,1.0000,18200.0000,18200.00,1,'2026-04-15 12:26:22','2026-04-15 12:26:22',NULL),(3,3,13,17,6,1.0000,40.0000,40.00,1,'2026-04-22 01:12:28','2026-04-22 01:12:28',NULL);
/*!40000 ALTER TABLE `sale_return_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_returns`
--

DROP TABLE IF EXISTS `sale_returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_returns` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sale_id` bigint unsigned NOT NULL,
  `customer_id` bigint unsigned DEFAULT NULL,
  `user_id` bigint unsigned NOT NULL,
  `return_date` date NOT NULL,
  `total_amount` decimal(15,2) NOT NULL,
  `refund_method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','completed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'completed',
  `reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sale_returns_reference_no_unique` (`reference_no`),
  KEY `sale_returns_sale_id_foreign` (`sale_id`),
  KEY `sale_returns_customer_id_foreign` (`customer_id`),
  KEY `sale_returns_user_id_foreign` (`user_id`),
  CONSTRAINT `sale_returns_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `sale_returns_sale_id_foreign` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sale_returns_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_returns`
--

LOCK TABLES `sale_returns` WRITE;
/*!40000 ALTER TABLE `sale_returns` DISABLE KEYS */;
INSERT INTO `sale_returns` VALUES (1,'RET-20260415-0001',1,NULL,1,'2026-04-15',18200.00,'cash','completed',NULL,'2026-04-15 11:37:12','2026-04-15 11:37:12',NULL),(2,'RET-20260415-0002',1,NULL,1,'2026-04-15',18200.00,'cash','completed',NULL,'2026-04-15 12:26:22','2026-04-15 12:26:22',NULL),(3,'RET-20260422-0003',9,NULL,1,'2026-04-22',40.00,'cash','completed','POS Exchange/Return','2026-04-22 01:12:28','2026-04-22 01:12:28',NULL);
/*!40000 ALTER TABLE `sale_returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `invoice_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` bigint unsigned DEFAULT NULL,
  `branch_id` bigint unsigned DEFAULT NULL,
  `user_id` bigint unsigned NOT NULL,
  `cash_register_id` bigint unsigned DEFAULT NULL,
  `coupon_id` bigint unsigned DEFAULT NULL,
  `sale_date` date NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `item_discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `cart_discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `coupon_discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `taxable_amount` decimal(15,2) NOT NULL,
  `tax_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(15,2) NOT NULL,
  `paid_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `due_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `change_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `profit` decimal(15,2) NOT NULL DEFAULT '0.00',
  `status` enum('completed','held','cancelled','returned') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'completed',
  `payment_status` enum('paid','partial','unpaid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'unpaid',
  `note` text COLLATE utf8mb4_unicode_ci,
  `shipping_address` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sales_invoice_no_unique` (`invoice_no`),
  KEY `sales_customer_id_foreign` (`customer_id`),
  KEY `sales_branch_id_foreign` (`branch_id`),
  KEY `sales_user_id_foreign` (`user_id`),
  CONSTRAINT `sales_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE SET NULL,
  CONSTRAINT `sales_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `sales_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
INSERT INTO `sales` VALUES (1,'INV-2026-0001',NULL,1,1,NULL,NULL,'2026-04-15',79100.00,1100.00,1000.00,0.00,78100.00,100.00,78200.00,78300.00,0.00,100.00,8100.00,'completed','paid','Deliver in time',NULL,'2026-04-15 05:50:55','2026-04-15 12:25:50',NULL),(2,'INV-2026-0002',NULL,1,1,NULL,NULL,'2026-04-16',140000.00,0.00,1000.00,0.00,139000.00,100.00,139100.00,139100.00,0.00,0.00,14000.00,'completed','paid','2month',NULL,'2026-04-16 08:40:36','2026-04-22 11:09:44',NULL),(3,'INV-2026-0003',1,1,1,NULL,NULL,'2026-04-20',3800.00,200.00,100.00,0.00,3700.00,100.00,3900.00,3900.00,0.00,0.00,1000.00,'completed','paid','Deliver in time',NULL,'2026-04-20 05:16:22','2026-04-20 05:16:22',NULL),(4,'INV-2026-0004',3,1,1,NULL,NULL,'2026-04-20',1600.00,0.00,0.00,0.00,1600.00,0.00,1600.00,1600.00,0.00,0.00,400.00,'completed','paid','Deliver in time',NULL,'2026-04-20 06:03:31','2026-04-20 06:03:31',NULL),(5,'INV-2026-0005',2,1,1,3,NULL,'2026-04-20',78000.00,0.00,1000.00,0.00,77000.00,0.00,77000.00,77000.00,0.00,0.00,7000.00,'completed','paid','Deliver in time',NULL,'2026-04-20 06:06:47','2026-04-20 06:06:47',NULL),(6,'INV-2026-0006',5,1,1,NULL,NULL,'2026-04-21',11300.00,0.00,200.00,0.00,11100.00,11100.00,22200.00,22200.00,0.00,0.00,2100.00,'completed','paid','POS Sale',NULL,'2026-04-21 11:59:17','2026-04-21 11:59:18',NULL),(9,'INV-2026-0007',NULL,1,1,NULL,NULL,'2026-04-22',1840.00,0.00,0.00,0.00,1840.00,0.00,1840.00,1840.00,0.00,0.00,810.00,'returned','paid','POS Sale',NULL,'2026-04-22 00:03:23','2026-04-22 01:12:28',NULL),(10,'INV-2026-0010',NULL,1,1,NULL,NULL,'2026-04-22',1840.00,0.00,0.00,0.00,1840.00,0.00,1840.00,1840.00,0.00,0.00,810.00,'completed','paid','POS Sale',NULL,'2026-04-22 00:20:23','2026-04-22 00:20:23',NULL),(11,'INV-2026-0011',4,1,1,5,NULL,'2026-04-22',466000.00,0.00,1000.00,0.00,465000.00,0.00,465100.00,465000.00,100.00,0.00,50000.00,'completed','partial','Deliver in time',NULL,'2026-04-22 11:19:05','2026-04-22 11:19:05',NULL),(12,'INV-2026-0012',NULL,1,1,5,NULL,'2026-04-22',24300.00,0.00,0.00,0.00,24300.00,0.00,24300.00,20000.00,4300.00,0.00,4800.00,'completed','partial',NULL,NULL,'2026-04-22 11:26:48','2026-04-22 11:26:48',NULL),(13,'INV-2026-0013',3,1,1,NULL,NULL,'2026-04-23',1800.00,0.00,270.00,0.00,1530.00,0.00,1530.00,1530.00,0.00,0.00,530.00,'completed','paid','POS Sale',NULL,'2026-04-23 11:44:49','2026-04-23 11:44:49',NULL),(14,'INV-2026-0014',NULL,1,1,NULL,NULL,'2026-04-23',5600.00,0.00,0.00,0.00,5600.00,0.00,5600.00,0.00,5600.00,0.00,1600.00,'completed','unpaid',NULL,NULL,'2026-04-23 11:51:46','2026-04-23 11:52:08','2026-04-23 11:52:08'),(16,'INV-2026-7PVSH0',NULL,1,1,5,NULL,'2026-04-25',10400.00,0.00,0.00,0.00,10400.00,0.00,10400.00,10400.00,0.00,0.00,1900.00,'completed','paid','POS Sale',NULL,'2026-04-25 11:05:23','2026-04-25 11:05:24',NULL);
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` longtext COLLATE utf8mb4_unicode_ci,
  `group` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'general',
  `type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'string',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `settings_key_unique` (`key`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'company_name','Multi-Tenant SaaS ERP','general','string','2026-04-26 13:11:28','2026-04-26 13:11:28',NULL),(2,'phone','01609345837','general','string','2026-04-26 13:11:28','2026-04-26 13:11:28',NULL),(3,'email','tamim19201052@outlook.com','general','string','2026-04-26 13:11:28','2026-04-26 13:11:28',NULL),(4,'address','Agrabad, Chittagong 4300.','general','string','2026-04-26 13:11:28','2026-04-26 13:24:18',NULL),(5,'currency','BDT','general','string','2026-04-26 13:11:28','2026-04-26 13:11:28',NULL),(6,'timezone','Asia/Dhaka','localization','string','2026-04-26 13:11:28','2026-04-29 03:32:30',NULL),(7,'logo','/uploads/logos/1777311115_logo_(2).png','general','string','2026-04-26 13:35:36','2026-04-27 11:31:55',NULL),(8,'payment_methods','[{\"id\":\"cash\",\"name\":\"Cash Payment\",\"type\":\"cash\",\"is_active\":1,\"details\":\"Receive cash at the counter.\"},{\"id\":\"bkash\",\"name\":\"bKash\",\"type\":\"mobile\",\"is_active\":1,\"details\":\"Merchant No: 01609345021\"},{\"id\":\"nagad\",\"name\":\"Nagad\",\"type\":\"mobile\",\"is_active\":1,\"details\":\"Merchant No: 01609345021\"},{\"id\":\"bank\",\"name\":\"Bank Transfer\",\"type\":\"bank\",\"is_active\":1,\"details\":\"A\\/C Name:  Hasan Enterprise\\nA\\/C No:  1023456789012\"},{\"id\":\"card\",\"name\":\"Credit\\/Debit Card\",\"type\":\"card\",\"is_active\":1,\"details\":\"POS Terminal Swipe : POS-784512\"}]','pos','json','2026-04-28 06:36:58','2026-04-28 06:37:57',NULL),(9,'invoice_prefix','INV-','invoice','string','2026-04-28 06:45:39','2026-04-28 06:45:39',NULL),(10,'invoice_template','standard','invoice','string','2026-04-28 06:45:39','2026-04-28 06:45:39',NULL),(11,'invoice_footer','Thank you for your business! Please come again.','invoice','string','2026-04-28 06:45:39','2026-04-28 06:45:39',NULL),(12,'show_tax_summary','1','invoice','string','2026-04-28 06:45:39','2026-04-28 06:45:39',NULL),(13,'show_watermark','0','invoice','string','2026-04-28 06:45:39','2026-04-28 06:59:45',NULL),(14,'mail_mailer','smtp','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(15,'mail_host','sandbox.smtp.mailtrap.io','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(16,'mail_port','2525','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(17,'mail_username','f359c4546f2669','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(18,'mail_password','464b465f363555','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(19,'mail_encryption','tls','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(20,'mail_from_address','info@shop1.com','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(21,'mail_from_name','Shop1 Admin','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(22,'sms_provider','twilio','communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(23,'sms_api_key',NULL,'communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(24,'sms_sender_id',NULL,'communications','string','2026-04-28 11:58:24','2026-04-28 11:58:24',NULL),(25,'barcode_type','UPCA','barcode','string','2026-04-28 12:56:43','2026-04-28 13:11:52',NULL),(26,'label_width','37','barcode','string','2026-04-28 12:56:43','2026-04-29 03:00:55',NULL),(27,'label_height','17','barcode','string','2026-04-28 12:56:43','2026-04-29 03:00:55',NULL),(28,'show_business_name','1','barcode','string','2026-04-28 12:56:43','2026-04-28 12:56:43',NULL),(29,'show_product_name','1','barcode','string','2026-04-28 12:56:43','2026-04-28 12:56:43',NULL),(30,'show_price','1','barcode','string','2026-04-28 12:56:43','2026-04-28 12:56:43',NULL),(31,'language','en','localization','string','2026-04-29 03:32:30','2026-04-29 03:42:36',NULL),(32,'date_format','d M, Y','localization','string','2026-04-29 03:32:30','2026-04-29 03:32:30',NULL),(33,'time_format','12h','localization','string','2026-04-29 03:32:30','2026-04-29 03:32:30',NULL);
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_adjustments`
--

DROP TABLE IF EXISTS `stock_adjustments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_adjustments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `branch_id` bigint unsigned NOT NULL,
  `type` enum('addition','deduction') COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `quantity_before` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `quantity_after` decimal(15,4) NOT NULL DEFAULT '0.0000',
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `stock_adjustments_reference_no_unique` (`reference_no`),
  KEY `stock_adjustments_product_id_foreign` (`product_id`),
  KEY `stock_adjustments_variant_id_foreign` (`variant_id`),
  KEY `stock_adjustments_branch_id_foreign` (`branch_id`),
  KEY `stock_adjustments_user_id_foreign` (`user_id`),
  CONSTRAINT `stock_adjustments_branch_id_foreign` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_adjustments_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_adjustments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `stock_adjustments_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_adjustments`
--

LOCK TABLES `stock_adjustments` WRITE;
/*!40000 ALTER TABLE `stock_adjustments` DISABLE KEYS */;
INSERT INTO `stock_adjustments` VALUES (1,'ADJ-20260408-8023',6,NULL,1,'addition',5.0000,40.0000,45.0000,'Found extra Stock',1,'2026-04-08 06:32:19','2026-04-08 06:32:19',NULL),(2,'ADJ-20260408-5399',1,1,1,'deduction',2.0000,10.0000,8.0000,'Expired',1,'2026-04-08 07:11:22','2026-04-08 07:11:22',NULL);
/*!40000 ALTER TABLE `stock_adjustments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_transfer_items`
--

DROP TABLE IF EXISTS `stock_transfer_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_transfer_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `transfer_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `received_qty` decimal(15,4) DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `stock_transfer_items_transfer_id_foreign` (`transfer_id`),
  KEY `stock_transfer_items_product_id_foreign` (`product_id`),
  KEY `stock_transfer_items_variant_id_foreign` (`variant_id`),
  CONSTRAINT `stock_transfer_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_transfer_items_transfer_id_foreign` FOREIGN KEY (`transfer_id`) REFERENCES `stock_transfers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_transfer_items_variant_id_foreign` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_transfer_items`
--

LOCK TABLES `stock_transfer_items` WRITE;
/*!40000 ALTER TABLE `stock_transfer_items` DISABLE KEYS */;
INSERT INTO `stock_transfer_items` VALUES (1,1,2,NULL,2.0000,NULL,NULL,'2026-04-08 07:45:41','2026-04-08 07:45:41',NULL),(2,1,6,NULL,1.0000,NULL,NULL,'2026-04-08 07:45:41','2026-04-08 07:45:41',NULL),(3,2,3,NULL,1.0000,NULL,NULL,'2026-04-08 07:49:15','2026-04-08 07:49:15',NULL),(4,3,1,2,2.0000,NULL,NULL,'2026-04-08 07:50:08','2026-04-08 07:50:08',NULL);
/*!40000 ALTER TABLE `stock_transfer_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_transfers`
--

DROP TABLE IF EXISTS `stock_transfers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_transfers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reference_no` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `from_branch_id` bigint unsigned NOT NULL,
  `to_branch_id` bigint unsigned NOT NULL,
  `status` enum('pending','in_transit','completed','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `shipped_at` timestamp NULL DEFAULT NULL,
  `received_at` timestamp NULL DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `sent_by` bigint unsigned NOT NULL,
  `received_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `stock_transfers_reference_no_unique` (`reference_no`),
  KEY `stock_transfers_from_branch_id_foreign` (`from_branch_id`),
  KEY `stock_transfers_to_branch_id_foreign` (`to_branch_id`),
  KEY `stock_transfers_sent_by_foreign` (`sent_by`),
  KEY `stock_transfers_received_by_foreign` (`received_by`),
  CONSTRAINT `stock_transfers_from_branch_id_foreign` FOREIGN KEY (`from_branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_transfers_received_by_foreign` FOREIGN KEY (`received_by`) REFERENCES `users` (`id`),
  CONSTRAINT `stock_transfers_sent_by_foreign` FOREIGN KEY (`sent_by`) REFERENCES `users` (`id`),
  CONSTRAINT `stock_transfers_to_branch_id_foreign` FOREIGN KEY (`to_branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_transfers`
--

LOCK TABLES `stock_transfers` WRITE;
/*!40000 ALTER TABLE `stock_transfers` DISABLE KEYS */;
INSERT INTO `stock_transfers` VALUES (1,'TRF-20260408-3856',1,2,'completed','2026-04-08 07:46:10','2026-04-08 07:46:28','Deliver by morning',1,1,'2026-04-08 07:45:41','2026-04-08 07:46:28',NULL),(2,'TRF-20260408-7634',1,4,'pending',NULL,NULL,'Fragile items',1,NULL,'2026-04-08 07:49:15','2026-04-08 07:49:15',NULL),(3,'TRF-20260408-6898',3,2,'in_transit','2026-04-08 07:50:29',NULL,'Deliver by morning',1,NULL,'2026-04-08 07:50:08','2026-04-08 07:50:29',NULL);
/*!40000 ALTER TABLE `stock_transfers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `supplier_groups`
--

DROP TABLE IF EXISTS `supplier_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `supplier_groups` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `supplier_groups`
--

LOCK TABLES `supplier_groups` WRITE;
/*!40000 ALTER TABLE `supplier_groups` DISABLE KEYS */;
INSERT INTO `supplier_groups` VALUES (1,'Electronics Suppliers','International suppliers providing imported goods','2026-04-09 03:23:20','2026-04-09 03:23:20',NULL),(2,'Wholesale Suppliers','Bulk product suppliers offering wholesale pricing','2026-04-09 03:23:48','2026-04-09 03:23:48',NULL),(3,'Import Suppliers','International suppliers providing imported goods','2026-04-09 03:24:39','2026-04-09 03:24:39',NULL),(4,'Local Suppliers','Suppliers operating within the local region','2026-04-09 03:25:11','2026-04-09 03:25:11',NULL),(5,'Furniture Suppliers','Suppliers of office and home furniture products','2026-04-09 03:25:47','2026-04-09 03:25:47',NULL);
/*!40000 ALTER TABLE `supplier_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `supplier_payments`
--

DROP TABLE IF EXISTS `supplier_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `supplier_payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `supplier_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `payment_date` date NOT NULL,
  `method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reference` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `supplier_payments_supplier_id_foreign` (`supplier_id`),
  KEY `supplier_payments_user_id_foreign` (`user_id`),
  CONSTRAINT `supplier_payments_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `supplier_payments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `supplier_payments`
--

LOCK TABLES `supplier_payments` WRITE;
/*!40000 ALTER TABLE `supplier_payments` DISABLE KEYS */;
INSERT INTO `supplier_payments` VALUES (1,3,1,6500.00,'2026-04-10','cash','PO: PO-000002 | Ref: DP-12344547','Payment against Purchase Order','2026-04-10 10:22:38','2026-04-10 10:22:38',NULL),(2,3,1,44000.00,'2026-04-10','cash','PO: PO-000003','Initial payment during purchase creation','2026-04-10 10:40:07','2026-04-10 10:40:07',NULL),(3,3,1,350.00,'2026-04-10','cash','PO: PO-000003 | Ref: DP-1234454767','Payment against Purchase Order','2026-04-10 11:00:11','2026-04-10 11:00:11',NULL),(4,1,1,70000.00,'2026-04-22','cash','PO: PO-000005','Initial payment during purchase creation','2026-04-22 11:13:21','2026-04-22 11:13:21',NULL),(5,3,1,100000.00,'2026-04-22','cash','PO: PO-000006','Initial payment during purchase creation','2026-04-22 11:14:45','2026-04-22 11:14:45',NULL),(6,1,1,4100.00,'2026-04-22','cash','PO: PO-000005 | Ref: DP-12344547555','Payment against Purchase Order','2026-04-22 11:15:55','2026-04-22 11:15:55',NULL);
/*!40000 ALTER TABLE `supplier_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `suppliers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `group_id` bigint unsigned DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `contact_person` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tax_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `opening_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `current_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `credit_limit` decimal(15,2) DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `suppliers_code_unique` (`code`),
  KEY `suppliers_group_id_foreign` (`group_id`),
  CONSTRAINT `suppliers_group_id_foreign` FOREIGN KEY (`group_id`) REFERENCES `supplier_groups` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES (1,'TechSource Ltd.','SUP-001',1,'01711112222','techsource@gmail.com','45 Motijheel C/A, Dhaka','Rahim Uddin','BIN-123456789',50000.00,-115000.00,100000.00,NULL,1,'2026-04-09 03:00:09','2026-04-22 11:15:55',NULL),(2,'Fashion Hub BD','SUP-002',2,'01822223333','fashionhub@gmail.com','New Market, Dhaka','Karima Akter','BIN-987654321',20000.00,20000.00,50000.00,NULL,1,'2026-04-09 03:03:19','2026-04-09 03:27:26',NULL),(3,'Global Electronics','SUP-003',1,'01822223335','global@gmail.com','Agrabad, Chittagong','Hasan Mahmud','BIN-987654327',75000.00,84100.00,150000.00,NULL,1,'2026-04-09 03:05:09','2026-04-22 11:14:45',NULL),(4,'Office Needs Ltd.','SUP-004',5,'01644445555','officeneeds@gmail.com','Khulna City, Khulna','Tanvir Hossain','BIN-741852963',15000.00,15000.00,40000.00,NULL,1,'2026-04-09 03:07:15','2026-04-09 03:26:39',NULL),(5,'Fresh Goods Supplier','SUP-005',4,'01555556666','freshgoods@gmail.com','Sylhet Sadar, Sylhet','Shila Begum','BIN-369258147',10000.00,10000.00,30000.00,NULL,1,'2026-04-09 03:08:55','2026-04-09 03:26:23',NULL);
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_rates`
--

DROP TABLE IF EXISTS `tax_rates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_rates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rate` decimal(8,4) NOT NULL,
  `type` enum('inclusive','exclusive') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'exclusive',
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_rates`
--

LOCK TABLES `tax_rates` WRITE;
/*!40000 ALTER TABLE `tax_rates` DISABLE KEYS */;
INSERT INTO `tax_rates` VALUES (1,'Standard VAT 15%',15.0000,'exclusive',1,1,'2026-04-19 03:45:00','2026-04-19 03:45:00',NULL),(2,'VAT Inclusive 15%',15.0000,'inclusive',0,1,'2026-04-19 03:45:31','2026-04-19 03:45:31',NULL),(3,'Reduced VAT 5%',5.0000,'exclusive',0,1,'2026-04-19 03:45:59','2026-04-19 03:45:59',NULL),(4,'Service Charge 10%',10.0000,'exclusive',0,1,'2026-04-19 03:46:24','2026-04-19 03:46:24',NULL),(5,'Zero VAT 0%',0.0000,'exclusive',0,1,'2026-04-19 03:46:42','2026-04-19 03:46:42',NULL);
/*!40000 ALTER TABLE `tax_rates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `units`
--

DROP TABLE IF EXISTS `units`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `units` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_name` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `base_unit_id` bigint unsigned DEFAULT NULL,
  `conversion_factor` decimal(10,4) NOT NULL DEFAULT '1.0000',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `units_short_name_unique` (`short_name`),
  KEY `units_base_unit_id_foreign` (`base_unit_id`),
  CONSTRAINT `units_base_unit_id_foreign` FOREIGN KEY (`base_unit_id`) REFERENCES `units` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `units`
--

LOCK TABLES `units` WRITE;
/*!40000 ALTER TABLE `units` DISABLE KEYS */;
INSERT INTO `units` VALUES (1,'Kilogram','kg',NULL,1.0000,1,'2026-04-08 03:27:55','2026-04-08 03:27:55'),(2,'Gram','g',1,0.0010,1,'2026-04-08 03:29:11','2026-04-08 03:29:11'),(3,'Milligram','mg',2,0.0010,1,'2026-04-08 03:30:17','2026-04-08 03:30:17'),(4,'Piece','pcs',NULL,1.0000,1,'2026-04-08 03:30:53','2026-04-08 03:30:53'),(5,'Dozen','dz',4,12.0000,1,'2026-04-08 03:31:47','2026-04-08 03:31:47'),(6,'Box','box',4,25.0000,1,'2026-04-08 03:32:40','2026-04-08 03:32:40');
/*!40000 ALTER TABLE `units` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `branch_id` bigint unsigned DEFAULT NULL,
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login_at` timestamp NULL DEFAULT NULL,
  `last_login_ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Manager','manager@example.com','01609345021','$2y$12$2XAj9OfL8sHa8CwhoGaIWO03f1Il8bXfK2U52J3dvGwjXiZISMXcu',1,'/uploads/avatars/1777317232_pexels-cottonbro-4855469.jpg',1,NULL,NULL,'2026-04-27 12:31:12','I8OYvr8Iqa','2026-04-27 12:31:13','2026-04-27 13:13:52',NULL),(2,'Tamim Hasan','admin@shop1.com','01609345021','$2y$12$YqDrlJypJxHE2gda7EyUsO/QTfTXi7ZPdXI3AcX5coWF3sk5SBQFu',1,'/uploads/avatars/1777317064_tamim.png',1,NULL,NULL,NULL,NULL,'2026-04-27 12:34:27','2026-04-27 13:11:04',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-29 16:12:05
