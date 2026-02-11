
CREATE DATABASE IF NOT EXISTS recycling_manager_selection_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE recycling_manager_selection_db;

-- 1. Candidates Table
CREATE TABLE IF NOT EXISTS candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    years_experience INT NOT NULL DEFAULT 0,
    current_role VARCHAR(100),
    skills JSON, -- Stores array like ["Six Sigma", "Waste Management"]
    resume_summary TEXT, -- The raw text we will feed to the AI
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_experience (years_experience)
);

-- 2. Evaluation Categories (Enums/Lookup)
-- Keeps our scoring criteria consistent.
CREATE TABLE IF NOT EXISTS evaluation_criteria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    criteria_name VARCHAR(50) NOT NULL UNIQUE, -- e.g., 'Crisis Management', 'Sustainability'
    description VARCHAR(255)
);

-- Seed the criteria immediately so they exist for constraints
INSERT IGNORE INTO evaluation_criteria (criteria_name, description) VALUES
('Crisis Management', 'Ability to handle production stoppages and safety incidents'),
('Sustainability Knowledge', 'Understanding of circular economy and environmental regulations'),
('Team Motivation', 'Leadership capabilities and conflict resolution');

-- 3. Evaluations Table
CREATE TABLE IF NOT EXISTS evaluations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidate_id INT NOT NULL,
    criteria_id INT NOT NULL,
    score INT NOT NULL CHECK (score >= 0 AND score <= 100), -- Normalized 0-100 scale
    ai_rationale TEXT, -- The "Why" behind the score
    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
    FOREIGN KEY (criteria_id) REFERENCES evaluation_criteria(id),
    UNIQUE KEY uk_candidate_criteria (candidate_id, criteria_id) -- One score per category per candidate
);

-- 4. Rankings View (The Leaderboard)
-- dynamic calculation of weighted averages.
CREATE OR REPLACE VIEW candidate_leaderboard AS
SELECT
    c.id,
    c.full_name,
    c.years_experience,
    COUNT(e.score) as criteria_evaluated,
    COALESCE(AVG(e.score), 0) as average_score,
    -- Calculate a weighted total if needed, for now we use simple Average
    RANK() OVER (ORDER BY AVG(e.score) DESC) as rank_position
FROM candidates c
LEFT JOIN evaluations e ON c.id = e.candidate_id
GROUP BY c.id;