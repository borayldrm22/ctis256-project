-- MySQL dump 10.13  Distrib 8.4.13, for Linux (aarch64)
--
-- Host: localhost    Database: yams
-- ------------------------------------------------------
-- Server version	8.4.13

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
-- Table structure for table `companies`
--

DROP TABLE IF EXISTS `companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `companies` (
  `companyId` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `companyName` varchar(120) NOT NULL,
  `representativeName` varchar(120) NOT NULL,
  `companyDescription` varchar(2000) NOT NULL DEFAULT '',
  `interviewLanguage` enum('English','Turkish','Both') NOT NULL DEFAULT 'English',
  `interviewQuota` int NOT NULL DEFAULT '0',
  `minimumCgpa` decimal(3,2) DEFAULT NULL,
  PRIMARY KEY (`companyId`),
  UNIQUE KEY `userId` (`userId`),
  CONSTRAINT `companies_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `companies_chk_1` CHECK ((`interviewQuota` between 0 and 1000)),
  CONSTRAINT `companies_chk_2` CHECK ((`minimumCgpa` between 0 and 4))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companies`
--

LOCK TABLES `companies` WRITE;
/*!40000 ALTER TABLE `companies` DISABLE KEYS */;
INSERT INTO `companies` VALUES (1,14,'Babacan Tech','Demet Evgar','Fictional software company building web products and information systems.','English',3,2.50),(2,15,'Cepbank Business','Metin Diyadin','Fictional banking and financial services company with technology and operations teams.','Both',3,2.70),(3,16,'Havadan War Systems','Derya Buyukustun','Fictional defense engineering company working on electronics and systems projects.','Turkish',2,3.00),(4,17,'Toptan Retail','Ihsan Dogramaci','Fictional retail company offering business, digital operations and customer experience opportunities.','Both',2,NULL);
/*!40000 ALTER TABLE `companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `companyDepartments`
--

DROP TABLE IF EXISTS `companyDepartments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `companyDepartments` (
  `companyId` int NOT NULL,
  `departmentId` int NOT NULL,
  PRIMARY KEY (`companyId`,`departmentId`),
  KEY `departmentId` (`departmentId`),
  CONSTRAINT `companyDepartments_ibfk_1` FOREIGN KEY (`companyId`) REFERENCES `companies` (`companyId`) ON DELETE CASCADE,
  CONSTRAINT `companyDepartments_ibfk_2` FOREIGN KEY (`departmentId`) REFERENCES `departments` (`departmentId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companyDepartments`
--

LOCK TABLES `companyDepartments` WRITE;
/*!40000 ALTER TABLE `companyDepartments` DISABLE KEYS */;
INSERT INTO `companyDepartments` VALUES (1,1),(1,2),(3,2),(4,3),(2,4),(4,4),(2,5),(3,6);
/*!40000 ALTER TABLE `companyDepartments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `companySectors`
--

DROP TABLE IF EXISTS `companySectors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `companySectors` (
  `companyId` int NOT NULL,
  `sectorId` int NOT NULL,
  PRIMARY KEY (`companyId`,`sectorId`),
  KEY `sectorId` (`sectorId`),
  CONSTRAINT `companySectors_ibfk_1` FOREIGN KEY (`companyId`) REFERENCES `companies` (`companyId`) ON DELETE CASCADE,
  CONSTRAINT `companySectors_ibfk_2` FOREIGN KEY (`sectorId`) REFERENCES `sectors` (`sectorId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companySectors`
--

LOCK TABLES `companySectors` WRITE;
/*!40000 ALTER TABLE `companySectors` DISABLE KEYS */;
INSERT INTO `companySectors` VALUES (1,1),(2,2),(3,3),(4,4),(2,5),(4,5),(3,6);
/*!40000 ALTER TABLE `companySectors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `departmentId` int NOT NULL AUTO_INCREMENT,
  `departmentName` varchar(100) NOT NULL,
  PRIMARY KEY (`departmentId`),
  UNIQUE KEY `departmentName` (`departmentName`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (4,'Business Administration'),(2,'Computer Engineering'),(5,'Economics'),(6,'Electrical and Electronics Engineering'),(3,'Industrial Engineering'),(1,'Information Systems and Technologies');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `interviewMatches`
--

DROP TABLE IF EXISTS `interviewMatches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `interviewMatches` (
  `matchId` int NOT NULL AUTO_INCREMENT,
  `studentId` int NOT NULL,
  `companyId` int NOT NULL,
  `matchSource` enum('automatic','manual') NOT NULL DEFAULT 'automatic',
  PRIMARY KEY (`matchId`),
  UNIQUE KEY `studentId` (`studentId`,`companyId`),
  KEY `companyId` (`companyId`),
  CONSTRAINT `interviewMatches_ibfk_1` FOREIGN KEY (`studentId`) REFERENCES `students` (`studentId`) ON DELETE CASCADE,
  CONSTRAINT `interviewMatches_ibfk_2` FOREIGN KEY (`companyId`) REFERENCES `companies` (`companyId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `interviewMatches`
--

LOCK TABLES `interviewMatches` WRITE;
/*!40000 ALTER TABLE `interviewMatches` DISABLE KEYS */;
INSERT INTO `interviewMatches` VALUES (1,2,1,'automatic'),(2,1,1,'automatic'),(3,7,1,'automatic'),(4,4,2,'automatic'),(5,5,2,'automatic'),(6,1,2,'automatic'),(7,6,3,'automatic'),(8,8,3,'automatic'),(9,4,4,'automatic'),(10,10,4,'automatic');
/*!40000 ALTER TABLE `interviewMatches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `programSettings`
--

DROP TABLE IF EXISTS `programSettings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `programSettings` (
  `settingsId` int NOT NULL,
  `applicationDeadline` datetime NOT NULL,
  `matchingFinalized` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`settingsId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `programSettings`
--

LOCK TABLES `programSettings` WRITE;
/*!40000 ALTER TABLE `programSettings` DISABLE KEYS */;
INSERT INTO `programSettings` VALUES (1,'2027-01-27 19:52:12',0);
/*!40000 ALTER TABLE `programSettings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sectors`
--

DROP TABLE IF EXISTS `sectors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sectors` (
  `sectorId` int NOT NULL AUTO_INCREMENT,
  `sectorName` varchar(100) NOT NULL,
  PRIMARY KEY (`sectorId`),
  UNIQUE KEY `sectorName` (`sectorName`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sectors`
--

LOCK TABLES `sectors` WRITE;
/*!40000 ALTER TABLE `sectors` DISABLE KEYS */;
INSERT INTO `sectors` VALUES (2,'Banking'),(5,'Consulting'),(3,'Defense'),(7,'Energy'),(4,'Retail'),(1,'Software'),(6,'Telecommunications');
/*!40000 ALTER TABLE `sectors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `studentSectors`
--

DROP TABLE IF EXISTS `studentSectors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `studentSectors` (
  `studentId` int NOT NULL,
  `sectorId` int NOT NULL,
  PRIMARY KEY (`studentId`,`sectorId`),
  KEY `sectorId` (`sectorId`),
  CONSTRAINT `studentSectors_ibfk_1` FOREIGN KEY (`studentId`) REFERENCES `students` (`studentId`) ON DELETE CASCADE,
  CONSTRAINT `studentSectors_ibfk_2` FOREIGN KEY (`sectorId`) REFERENCES `sectors` (`sectorId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `studentSectors`
--

LOCK TABLES `studentSectors` WRITE;
/*!40000 ALTER TABLE `studentSectors` DISABLE KEYS */;
INSERT INTO `studentSectors` VALUES (1,1),(2,1),(7,1),(8,1),(11,1),(1,2),(4,2),(5,2),(11,2),(12,2),(2,3),(3,3),(6,3),(8,3),(10,3),(4,4),(7,4),(9,4),(3,5),(4,5),(5,5),(9,5),(10,5),(12,5),(6,6),(6,7),(10,7);
/*!40000 ALTER TABLE `studentSectors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `students` (
  `studentId` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `studentNumber` varchar(12) NOT NULL,
  `givenName` varchar(60) NOT NULL,
  `familyName` varchar(60) NOT NULL,
  `departmentId` int NOT NULL,
  `cgpa` decimal(3,2) DEFAULT NULL,
  `interviewLanguage` enum('English','Turkish','Both') NOT NULL DEFAULT 'English',
  `cvFilename` varchar(120) DEFAULT NULL,
  `evaluationScore` decimal(5,2) DEFAULT NULL,
  `applicationSubmitted` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`studentId`),
  UNIQUE KEY `userId` (`userId`),
  UNIQUE KEY `studentNumber` (`studentNumber`),
  KEY `departmentId` (`departmentId`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `students_ibfk_2` FOREIGN KEY (`departmentId`) REFERENCES `departments` (`departmentId`) ON DELETE RESTRICT,
  CONSTRAINT `students_chk_1` CHECK ((`cgpa` between 0 and 4)),
  CONSTRAINT `students_chk_2` CHECK ((`evaluationScore` between 0 and 100))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (1,2,'22201001','Nese','Sahin Ozcelik',1,3.42,'Both','demo-22201001.pdf',92.00,1),(2,3,'22201002','Alperen','Siki',2,3.71,'English','demo-22201002.pdf',96.00,1),(3,4,'22201003','Elif','Koçhan',3,3.16,'Both','demo-22201003.pdf',85.00,1),(4,5,'22201004','Bora','Yildirim',4,3.55,'English','demo-22201004.pdf',91.00,1),(5,6,'22201005','Metin Demir','Demirel',5,2.85,'Turkish','demo-22201005.pdf',77.00,1),(6,7,'22201006','Dicle','Bilgin',6,3.80,'Both','demo-22201006.pdf',94.00,1),(7,8,'22201007','Umut','Huseyinoglu',1,2.64,'English','demo-22201007.pdf',80.00,1),(8,9,'22201008','Efe Mert','Sahin',2,3.20,'Turkish','demo-22201008.pdf',88.00,1),(9,10,'22201009','Berk','Onder',4,2.35,'Both','demo-22201009.pdf',74.00,1),(10,11,'22201010','Ada','Ozer',3,3.65,'English','demo-22201010.pdf',90.00,1),(11,12,'22201011','Anjel Bercem','Akozel',1,3.10,'Both','demo-22201011.pdf',NULL,0),(12,13,'22201012','Irfan Can','Egribayat',5,3.40,'English','demo-22201012.pdf',NULL,1);
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `userId` int NOT NULL AUTO_INCREMENT,
  `email` varchar(160) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `displayName` varchar(120) NOT NULL,
  `userRole` enum('admin','student','company') NOT NULL,
  PRIMARY KEY (`userId`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Career Center','admin'),(2,'nese@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Nese Sahin Ozcelik','student'),(3,'alperen@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Alperen Siki','student'),(4,'elif@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Elif Koçhan','student'),(5,'bora@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Bora Yildirim','student'),(6,'metin@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Metin Demir Demirel','student'),(7,'dicle@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Dicle Bilgin','student'),(8,'umut@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Umut Huseyinoglu','student'),(9,'efe@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Efe Mert Sahin','student'),(10,'berk@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Berk Onder','student'),(11,'ada@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Ada Ozer','student'),(12,'anjel@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Anjel Bercem Akozel','student'),(13,'irfan@bilkent.edu.tr','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Irfan Can Egribayat','student'),(14,'babacantech@company.com','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Demet Evgar','company'),(15,'cepbankbusiness@company.com','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Metin Diyadin','company'),(16,'havadanwarsystems@company.com','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Derya Buyukustun','company'),(17,'toptanretail@company.com','$2b$10$ZgKKTwFY3oQ3350N7SM9YOujcpyvoezHmZsCUiTaP7jJsLE/yg2Qa','Ihsan Dogramaci','company');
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

-- Dump completed on 2026-12-28 20:17:25
