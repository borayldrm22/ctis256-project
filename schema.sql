CREATE TABLE IF NOT EXISTS departments (
 departmentId INT AUTO_INCREMENT PRIMARY KEY,
 departmentName VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS sectors (
 sectorId INT AUTO_INCREMENT PRIMARY KEY,
 sectorName VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS users (
 userId INT AUTO_INCREMENT PRIMARY KEY,
 email VARCHAR(160) NOT NULL UNIQUE,
 passwordHash VARCHAR(255) NOT NULL,
 displayName VARCHAR(120) NOT NULL,
 userRole ENUM('admin','student','company') NOT NULL
);
CREATE TABLE IF NOT EXISTS students (
 studentId INT AUTO_INCREMENT PRIMARY KEY,
 userId INT NOT NULL UNIQUE,
 studentNumber VARCHAR(12) NOT NULL UNIQUE,
 givenName VARCHAR(60) NOT NULL,
 familyName VARCHAR(60) NOT NULL,
 departmentId INT NOT NULL,
 cgpa DECIMAL(3,2) NULL,
 interviewLanguage ENUM('English','Turkish','Both') NOT NULL DEFAULT 'English',
 cvFilename VARCHAR(120) NULL,
 evaluationScore DECIMAL(5,2) NULL,
 applicationSubmitted BOOLEAN NOT NULL DEFAULT FALSE,
 FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE,
 FOREIGN KEY (departmentId) REFERENCES departments(departmentId) ON DELETE RESTRICT,
 CHECK (cgpa BETWEEN 0 AND 4),
 CHECK (evaluationScore BETWEEN 0 AND 100)
);
CREATE TABLE IF NOT EXISTS companies (
 companyId INT AUTO_INCREMENT PRIMARY KEY,
 userId INT NOT NULL UNIQUE,
 companyName VARCHAR(120) NOT NULL,
 representativeName VARCHAR(120) NOT NULL,
 companyDescription VARCHAR(2000) NOT NULL DEFAULT '',
 interviewLanguage ENUM('English','Turkish','Both') NOT NULL DEFAULT 'English',
 interviewQuota INT NOT NULL DEFAULT 0,
 minimumCgpa DECIMAL(3,2) NULL,
 FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE,
 CHECK (interviewQuota BETWEEN 0 AND 1000),
 CHECK (minimumCgpa BETWEEN 0 AND 4)
);
CREATE TABLE IF NOT EXISTS studentSectors (
 studentId INT NOT NULL, sectorId INT NOT NULL,
 PRIMARY KEY (studentId, sectorId),
 FOREIGN KEY (studentId) REFERENCES students(studentId) ON DELETE CASCADE,
 FOREIGN KEY (sectorId) REFERENCES sectors(sectorId) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS companySectors (
 companyId INT NOT NULL, sectorId INT NOT NULL,
 PRIMARY KEY (companyId, sectorId),
 FOREIGN KEY (companyId) REFERENCES companies(companyId) ON DELETE CASCADE,
 FOREIGN KEY (sectorId) REFERENCES sectors(sectorId) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS companyDepartments (
 companyId INT NOT NULL, departmentId INT NOT NULL,
 PRIMARY KEY (companyId, departmentId),
 FOREIGN KEY (companyId) REFERENCES companies(companyId) ON DELETE CASCADE,
 FOREIGN KEY (departmentId) REFERENCES departments(departmentId) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS interviewMatches (
 matchId INT AUTO_INCREMENT PRIMARY KEY,
 studentId INT NOT NULL, companyId INT NOT NULL,
 matchSource ENUM('automatic','manual') NOT NULL DEFAULT 'automatic',
 UNIQUE (studentId, companyId),
 FOREIGN KEY (studentId) REFERENCES students(studentId) ON DELETE CASCADE,
 FOREIGN KEY (companyId) REFERENCES companies(companyId) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS programSettings (
 settingsId INT PRIMARY KEY,
 applicationDeadline DATETIME NOT NULL,
 matchingFinalized BOOLEAN NOT NULL DEFAULT FALSE
);
INSERT IGNORE INTO programSettings VALUES (1, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY), FALSE);
