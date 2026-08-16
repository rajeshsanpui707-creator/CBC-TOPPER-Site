-- ============================================================================
-- CBC TOPPER LMS - Production-Grade Scalable MySQL 8.0 Database Schema
-- Database: cbc_topper_lms
-- Enterprise Features: Normalized 3NF, High-Performance Indexing, Cascading Foreign Keys,
-- Progress Tracking, Device Auditing, Multi-Module Content Management.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `cbc_topper_lms`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `cbc_topper_lms`;

-- Temporarily disable foreign key constraints for clean table recreations
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. USERS & ROLES
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(50) NOT NULL COMMENT 'Business Identifier e.g., ST001, ADM001',
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `mobile` VARCHAR(20) NOT NULL,
  `role` ENUM('admin', 'student', 'teacher', 'guest') NOT NULL DEFAULT 'student',
  `status` ENUM('Active', 'Blocked', 'Pending') NOT NULL DEFAULT 'Active',
  `avatar_url` VARCHAR(500) NULL DEFAULT NULL,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_user_id` (`user_id`),
  UNIQUE KEY `uk_users_email` (`email`),
  UNIQUE KEY `uk_users_mobile` (`mobile`),
  INDEX `idx_users_role_status` (`role`, `status`),
  INDEX `idx_users_email_mobile` (`email`, `mobile`),
  INDEX `idx_users_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. OTP AUTHENTICATION & RATE LIMITING
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `otps`;
CREATE TABLE `otps` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identifier` VARCHAR(150) NOT NULL COMMENT 'Email or Mobile Number',
  `channel` ENUM('SMS', 'EMAIL', 'BOTH') NOT NULL DEFAULT 'SMS',
  `otp_code` VARCHAR(10) NOT NULL,
  `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_otps_lookup` (`identifier`, `otp_code`, `is_verified`),
  INDEX `idx_otps_expires_at` (`expires_at`),
  INDEX `idx_otps_rate_limit` (`identifier`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. USER SESSIONS (Single Device Login Enforcement)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `user_sessions`;
CREATE TABLE `user_sessions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(50) NOT NULL,
  `session_token` VARCHAR(255) NOT NULL,
  `device_hash` VARCHAR(100) NULL DEFAULT NULL,
  `device_name` VARCHAR(255) NULL DEFAULT NULL,
  `ip_address` VARCHAR(45) NULL DEFAULT NULL,
  `user_agent` TEXT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_activity_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_sessions_token` (`session_token`),
  INDEX `idx_sessions_user_active` (`user_id`, `is_active`),
  INDEX `idx_sessions_expires_at` (`expires_at`),
  CONSTRAINT `fk_user_sessions_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. COURSE CATEGORIES
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NULL DEFAULT NULL,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categories_category_id` (`category_id`),
  UNIQUE KEY `uk_categories_slug` (`slug`),
  INDEX `idx_categories_order` (`display_order`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. COURSES CATALOG
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `courses`;
CREATE TABLE `courses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `course_id` VARCHAR(50) NOT NULL,
  `course_code` VARCHAR(50) NOT NULL,
  `course_name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NULL DEFAULT NULL,
  `category_id` VARCHAR(50) NULL DEFAULT NULL,
  `category_name` VARCHAR(100) NULL DEFAULT NULL,
  `description` TEXT NULL,
  `thumbnail_url` VARCHAR(500) NULL DEFAULT NULL,
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `sale_price` DECIMAL(10,2) NULL DEFAULT NULL,
  `total_chapters` INT UNSIGNED NOT NULL DEFAULT 0,
  `instructor` VARCHAR(100) NULL DEFAULT NULL,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `status` ENUM('Active', 'Hidden', 'Archived') NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_courses_course_id` (`course_id`),
  UNIQUE KEY `uk_courses_course_code` (`course_code`),
  INDEX `idx_courses_status_order` (`status`, `display_order`),
  INDEX `idx_courses_category` (`category_id`),
  CONSTRAINT `fk_courses_category_id`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. COURSE CHAPTERS / SECTIONS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `course_sections`;
CREATE TABLE `course_sections` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `section_id` VARCHAR(50) NOT NULL,
  `course_id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sections_section_id` (`section_id`),
  INDEX `idx_sections_course_order` (`course_id`, `display_order`),
  CONSTRAINT `fk_sections_course_id`
    FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. COURSE CONTENTS (Lectures, Notes, PDFs, Tests)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `course_contents`;
CREATE TABLE `course_contents` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `content_id` VARCHAR(50) NOT NULL,
  `course_id` VARCHAR(50) NOT NULL,
  `section_id` VARCHAR(50) NULL DEFAULT NULL,
  `parent_id` VARCHAR(50) NULL DEFAULT NULL COMMENT 'For nested folder hierarchy',
  `title` VARCHAR(255) NOT NULL,
  `type` ENUM('folder', 'video', 'audio', 'pdf', 'doc', 'ppt', 'zip', 'html', 'txt', 'test') NOT NULL DEFAULT 'folder',
  `file_url` VARCHAR(500) NULL DEFAULT NULL,
  `mime_type` VARCHAR(100) NULL DEFAULT NULL,
  `file_size_bytes` BIGINT UNSIGNED NULL DEFAULT 0,
  `duration` VARCHAR(50) NULL DEFAULT NULL,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_free_preview` TINYINT(1) NOT NULL DEFAULT 0,
  `visibility` ENUM('visible', 'hidden') NOT NULL DEFAULT 'visible',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_course_contents_content_id` (`content_id`),
  INDEX `idx_contents_course_parent` (`course_id`, `parent_id`),
  INDEX `idx_contents_section_order` (`section_id`, `display_order`),
  INDEX `idx_contents_visibility_order` (`visibility`, `display_order`),
  CONSTRAINT `fk_course_contents_course_id`
    FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_course_contents_section_id`
    FOREIGN KEY (`section_id`) REFERENCES `course_sections` (`section_id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_course_contents_parent_id`
    FOREIGN KEY (`parent_id`) REFERENCES `course_contents` (`content_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. STUDENT COURSE ENROLLMENTS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `student_courses`;
CREATE TABLE `student_courses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enrollment_id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(50) NOT NULL,
  `course_id` VARCHAR(50) NOT NULL,
  `enrollment_type` ENUM('purchase', 'manual_admin', 'free_trial', 'scholarship') NOT NULL DEFAULT 'manual_admin',
  `enrollment_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expiry_date` DATETIME NULL DEFAULT NULL,
  `status` ENUM('Active', 'Expired', 'Revoked', 'Pending') NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_student_courses_enrollment_id` (`enrollment_id`),
  UNIQUE KEY `uk_student_courses_user_course` (`user_id`, `course_id`),
  INDEX `idx_student_courses_user_status` (`user_id`, `status`),
  INDEX `idx_student_courses_course_id` (`course_id`),
  CONSTRAINT `fk_student_courses_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_student_courses_course_id`
    FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. STUDENT LEARNING PROGRESS TRACKER
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `user_content_progress`;
CREATE TABLE `user_content_progress` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(50) NOT NULL,
  `course_id` VARCHAR(50) NOT NULL,
  `content_id` VARCHAR(50) NOT NULL,
  `last_position_seconds` INT UNSIGNED NOT NULL DEFAULT 0,
  `progress_percent` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `is_completed` TINYINT(1) NOT NULL DEFAULT 0,
  `completed_at` DATETIME NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_content` (`user_id`, `content_id`),
  INDEX `idx_progress_user_course` (`user_id`, `course_id`),
  CONSTRAINT `fk_progress_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_progress_course_id`
    FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_progress_content_id`
    FOREIGN KEY (`content_id`) REFERENCES `course_contents` (`content_id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. SYSTEM ACTIVITY & AUDIT LOGS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `log_id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(50) NULL DEFAULT NULL,
  `action` VARCHAR(100) NOT NULL,
  `module` VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',
  `details` JSON NULL COMMENT 'Structured JSON payloads for security audits',
  `ip_address` VARCHAR(45) NULL DEFAULT NULL,
  `user_agent` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_activity_logs_log_id` (`log_id`),
  INDEX `idx_logs_user_module` (`user_id`, `module`),
  INDEX `idx_logs_action_created` (`action`, `created_at`),
  INDEX `idx_logs_created_at` (`created_at`),
  CONSTRAINT `fk_activity_logs_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. DYNAMIC SYSTEM SETTINGS
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `system_settings`;
CREATE TABLE `system_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` TEXT NULL,
  `data_type` ENUM('string', 'number', 'boolean', 'json') NOT NULL DEFAULT 'string',
  `description` VARCHAR(255) NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_system_settings_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Re-enable Foreign Key constraints
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- INITIAL SEED DATA
-- ============================================================================

-- Categories Seed
INSERT INTO `categories` (`category_id`, `name`, `slug`, `description`, `display_order`) VALUES
('CAT001', 'CBSE Class 10', 'cbse-class-10', 'Comprehensive preparation for CBSE Class 10 Board Examinations', 1),
('CAT002', 'CBSE Class 12', 'cbse-class-12', 'In-depth Board and Competitive exam foundation for Class 12', 2);

-- System Settings Seed
INSERT INTO `system_settings` (`setting_key`, `setting_value`, `data_type`, `description`) VALUES
('whatsapp_contact_number', '919876543210', 'string', 'WhatsApp contact phone number for guest inquiries & purchases'),
('whatsapp_default_message', 'Hello, I am interested in purchasing course: ', 'string', 'Default message prefix for WhatsApp purchase link'),
('otp_expiration_minutes', '10', 'number', 'OTP validity window in minutes'),
('session_timeout_minutes', '60', 'number', 'User active session timeout in minutes');

-- Users Seed
INSERT INTO `users` (`user_id`, `name`, `email`, `mobile`, `role`, `status`) VALUES
('ADM001', 'System Administrator', 'admin@cbctopper.com', '9999999999', 'admin', 'Active'),
('ST001', 'Aarav Patel', 'aarav.patel@cbctopper.com', '9876543210', 'student', 'Active'),
('ST002', 'Ananya Sharma', 'ananya.s@cbctopper.com', '9876543211', 'student', 'Active'),
('ST003', 'Rohan Gupta', 'rohan.gupta@cbctopper.com', '9876543212', 'student', 'Active');

-- Courses Seed
INSERT INTO `courses` (`course_id`, `course_code`, `course_name`, `slug`, `category_id`, `category_name`, `description`, `thumbnail_url`, `price`, `sale_price`, `total_chapters`, `instructor`, `display_order`, `status`) VALUES
('CRS001', 'CBC-10-MATH', 'Class 10 CBSE Mathematics Mastery 2024', 'class-10-cbse-mathematics-mastery-2024', 'CAT001', 'CBSE Class 10', 'Complete NCERT coverage with solved exemplar problems, chapterwise mock tests, and board exam preparation guide.', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600', 2999.00, 1999.00, 15, 'Dr. Rajesh Sharma', 1, 'Active'),
('CRS002', 'CBC-10-SCI', 'Class 10 Physics & Chemistry Ultimate Batch', 'class-10-physics-chemistry-ultimate-batch', 'CAT001', 'CBSE Class 10', 'In-depth conceptual lectures for Physics optics, electricity, and Chemistry chemical reactions & carbon compounds.', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600', 2499.00, 1499.00, 12, 'Prof. Sunita Verma', 2, 'Active'),
('CRS003', 'CBC-12-PHY', 'Class 12 Physics Board + JEE Foundation', 'class-12-physics-board-jee-foundation', 'CAT002', 'CBSE Class 12', 'Electrostatics, Magnetism, Optics and Modern Physics with problem-solving shortcuts and previous 10 years questions.', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=600', 3499.00, 2499.00, 14, 'Er. Vikram Malhotra', 3, 'Active');

-- Student Enrollments Seed
INSERT INTO `student_courses` (`enrollment_id`, `user_id`, `course_id`, `enrollment_type`, `status`) VALUES
('ENR001', 'ST001', 'CRS001', 'manual_admin', 'Active'),
('ENR002', 'ST001', 'CRS002', 'manual_admin', 'Active'),
('ENR003', 'ST002', 'CRS001', 'manual_admin', 'Active');

-- Course Sections Seed
INSERT INTO `course_sections` (`section_id`, `course_id`, `title`, `description`, `display_order`) VALUES
('SEC001', 'CRS001', 'Chapter 1: Real Numbers', 'Fundamental Theorem of Arithmetic and Euclid Lemma', 1),
('SEC002', 'CRS001', 'Chapter 2: Polynomials', 'Zeroes of Polynomials and Division Algorithm', 2);

-- Course Contents Seed
INSERT INTO `course_contents` (`content_id`, `course_id`, `section_id`, `parent_id`, `title`, `type`, `file_url`, `duration`, `display_order`, `visibility`) VALUES
('CNT001', 'CRS001', 'SEC001', NULL, 'Chapter 1: Real Numbers Folder', 'folder', NULL, NULL, 1, 'visible'),
('CNT002', 'CRS001', 'SEC001', 'CNT001', 'Euclid Division Lemma & Fundamental Theorem Video', 'video', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', '24 mins', 1, 'visible'),
('CNT003', 'CRS001', 'SEC001', 'CNT001', 'Chapter 1 NCERT Solutions PDF', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '15 pages', 2, 'visible');
