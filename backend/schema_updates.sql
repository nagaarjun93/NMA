-- Schema Updates for Online Aptitude Assessment System

-- 1. Add new columns to students table
ALTER TABLE students ADD COLUMN course_name VARCHAR(255) NULL;
ALTER TABLE students ADD COLUMN trainer_name VARCHAR(255) NULL;
ALTER TABLE students ADD COLUMN register_date DATETIME NULL;
ALTER TABLE students ADD COLUMN last_login DATETIME NULL;
ALTER TABLE students ADD COLUMN status VARCHAR(50) DEFAULT 'ACTIVE';

-- 2. Add new columns to results table
ALTER TABLE results ADD COLUMN time_taken INT DEFAULT 0;
ALTER TABLE results ADD COLUMN correct_answers INT DEFAULT 0;
ALTER TABLE results ADD COLUMN wrong_answers INT DEFAULT 0;

-- 3. Create otp_verifications table
CREATE TABLE IF NOT EXISTS otp_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    otp VARCHAR(10) NOT NULL,
    expiry_time DATETIME NOT NULL
);

-- ================================================================
-- MIGRATION: Remove time-slot feature (Req 1)
-- ================================================================

-- 4. Remove time_slot column from students (if it exists from prior schema)
ALTER TABLE students DROP COLUMN IF EXISTS time_slot;

-- 5. Drop the time_slot_groups table (no longer needed)
DROP TABLE IF EXISTS time_slot_groups;

-- ================================================================
-- MIGRATION: Add per-category test duration (Req 2)
-- ================================================================

-- 6. Create category_durations lookup table
--    Spring JPA ddl-auto=update will auto-create this on startup;
--    run manually only if ddl-auto is set to 'none' or 'validate'.
CREATE TABLE IF NOT EXISTS category_durations (
    category VARCHAR(255) NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 30,
    PRIMARY KEY (category)
);
