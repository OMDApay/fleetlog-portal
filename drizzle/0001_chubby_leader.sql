CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` varchar(64) NOT NULL,
	`name` varchar(180) NOT NULL,
	`apiBearerToken` varchar(255) NOT NULL,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`),
	CONSTRAINT `companies_companyId_unique` UNIQUE(`companyId`),
	CONSTRAINT `companies_apiBearerToken_unique` UNIQUE(`apiBearerToken`)
);
--> statement-breakpoint
CREATE TABLE `project_sites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(64) NOT NULL,
	`companyId` varchar(64) NOT NULL,
	`siteName` varchar(180) NOT NULL,
	`latitude` double NOT NULL,
	`longitude` double NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `project_sites_id` PRIMARY KEY(`id`),
	CONSTRAINT `project_sites_siteId_unique` UNIQUE(`siteId`)
);
--> statement-breakpoint
CREATE TABLE `shifts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shiftId` varchar(128) NOT NULL,
	`companyId` varchar(64) NOT NULL,
	`missionStatus` enum('ongoing','completed') NOT NULL DEFAULT 'ongoing',
	`driverName` varchar(180) NOT NULL,
	`vehiclePlate` varchar(80) NOT NULL,
	`payload` text NOT NULL,
	`lastLatitude` double,
	`lastLongitude` double,
	`arrivalAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shifts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
INSERT INTO `companies` (`companyId`, `name`, `apiBearerToken`) VALUES ('omda-transport', 'Omda Transport', CONCAT('omda_', REPLACE(UUID(), '-', ''))) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);
--> statement-breakpoint
INSERT INTO `project_sites` (`siteId`, `companyId`, `siteName`, `latitude`, `longitude`) VALUES ('site-omda-01', 'omda-transport', 'بوابة السخنة', 29.6465, 32.3162) ON DUPLICATE KEY UPDATE `siteName`=VALUES(`siteName`), `latitude`=VALUES(`latitude`), `longitude`=VALUES(`longitude`);
