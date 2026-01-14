-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Jan 14, 2026 at 02:10 AM
-- Server version: 12.2.1-MariaDB-deb13
-- PHP Version: 8.4.16

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `rhosyngs_dogdb`
--

-- --------------------------------------------------------

--
-- Table structure for table `about_rhosyn`
--

CREATE TABLE `about_rhosyn` (
  `id` int(11) NOT NULL,
  `order` int(11) NOT NULL DEFAULT 100,
  `name` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `created_by` varchar(255) NOT NULL,
  `last_modified_by` varchar(255) NOT NULL,
  `created_time` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `last_modified` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsAddInfo`
--

CREATE TABLE `dogsAddInfo` (
  `dogID` int(11) NOT NULL DEFAULT 0,
  `Colour` mediumtext DEFAULT NULL,
  `Owner` mediumtext DEFAULT NULL,
  `Breeder` mediumtext DEFAULT NULL,
  `Imported` mediumtext DEFAULT NULL,
  `MicrochipTattoo` mediumtext DEFAULT NULL,
  `SurveyCritique` mediumtext DEFAULT NULL,
  `Surveyor` mediumtext DEFAULT NULL,
  `FaultsVirtues` mediumtext DEFAULT NULL,
  `BreedingAdvice` mediumtext DEFAULT NULL,
  `Height` mediumtext DEFAULT NULL,
  `EyeColour` mediumtext DEFAULT NULL,
  `LineBreeding` mediumtext DEFAULT NULL,
  `ShowResults` text DEFAULT NULL,
  `addinfoTSTAMP` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsBreedArticles`
--

CREATE TABLE `dogsBreedArticles` (
  `pid` int(10) NOT NULL,
  `cid` varchar(255) NOT NULL DEFAULT 'default',
  `title` varchar(255) NOT NULL DEFAULT '',
  `subtitle` varchar(255) NOT NULL DEFAULT '',
  `active` enum('False','True') NOT NULL DEFAULT 'True',
  `page_header` text NOT NULL,
  `text` text NOT NULL,
  `page_footer` text NOT NULL,
  `signature` text NOT NULL,
  `date_added` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `last_modified` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsFAQ`
--

CREATE TABLE `dogsFAQ` (
  `id` tinyint(4) NOT NULL,
  `id_cat` varchar(250) DEFAULT 'default',
  `question` varchar(255) DEFAULT NULL,
  `answer` text DEFAULT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsFemales`
--

CREATE TABLE `dogsFemales` (
  `dogID` int(11) NOT NULL,
  `ORDER` int(11) NOT NULL DEFAULT 100
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsInfo`
--

CREATE TABLE `dogsInfo` (
  `dogID` int(11) NOT NULL,
  `Name` varchar(200) DEFAULT NULL,
  `Sex` enum('M','F') DEFAULT NULL,
  `DOB` date DEFAULT NULL,
  `Sire` varchar(200) DEFAULT NULL,
  `Dam` varchar(200) DEFAULT NULL,
  `RegNo` varchar(50) DEFAULT NULL,
  `Titles` varchar(50) DEFAULT NULL,
  `Obedience` varchar(50) DEFAULT NULL,
  `Gd` varchar(50) DEFAULT NULL,
  `HipScore` varchar(50) DEFAULT NULL,
  `ElbowScore` varchar(50) DEFAULT NULL,
  `Classification` varchar(50) DEFAULT NULL,
  `Certifications` varchar(50) DEFAULT NULL,
  `HNEG` varchar(50) DEFAULT NULL,
  `doginfoTSTAMP` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `activated` enum('N','Y') NOT NULL DEFAULT 'Y'
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsmanagement`
--

CREATE TABLE `dogsmanagement` (
  `id` int(11) NOT NULL,
  `username` varchar(250) NOT NULL,
  `password` varchar(250) NOT NULL,
  `name` varchar(50) NOT NULL,
  `surname` varchar(50) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsPhoto`
--

CREATE TABLE `dogsPhoto` (
  `PhotoID` int(11) NOT NULL,
  `FileName` text NOT NULL,
  `DogName` varchar(200) NOT NULL DEFAULT '',
  `PhotoDesc` text NOT NULL,
  `PhotoClass` enum('Content','Dogs') NOT NULL DEFAULT 'Content',
  `activated` enum('N','Y') NOT NULL DEFAULT 'Y',
  `userID` varchar(250) NOT NULL DEFAULT 'Stephen'
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsSlideshows`
--

CREATE TABLE `dogsSlideshows` (
  `slideshow_id` int(11) NOT NULL,
  `slideshow_name` varchar(250) NOT NULL,
  `slideshow_description` text NOT NULL,
  `slideshow_photos` text NOT NULL,
  `frontpage_slideshow` enum('False','True') NOT NULL DEFAULT 'False'
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsStudDogs`
--

CREATE TABLE `dogsStudDogs` (
  `dogID` int(11) NOT NULL,
  `ORDER` int(11) NOT NULL DEFAULT 100
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogsupncoming`
--

CREATE TABLE `dogsupncoming` (
  `dogID` int(11) NOT NULL,
  `ORDER` int(11) NOT NULL DEFAULT 100
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogs_encyclopedia`
--

CREATE TABLE `dogs_encyclopedia` (
  `eid` int(10) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `description` text NOT NULL,
  `active` enum('False','True') NOT NULL DEFAULT 'True'
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dogs_encyclopedia_text`
--

CREATE TABLE `dogs_encyclopedia_text` (
  `tid` int(10) NOT NULL,
  `eid` int(10) NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '',
  `text` text NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `for_sale`
--

CREATE TABLE `for_sale` (
  `fs_id` int(11) NOT NULL,
  `fs_title` varchar(100) NOT NULL,
  `fs_blurb` varchar(255) NOT NULL,
  `fs_text` text NOT NULL,
  `fs_linked_animal` varchar(255) NOT NULL,
  `fs_price` varchar(100) NOT NULL,
  `fs_start_date` datetime NOT NULL,
  `fs_end_date` datetime NOT NULL,
  `fs_active` enum('False','True') NOT NULL DEFAULT 'False',
  `fs_sold` enum('False','True') NOT NULL DEFAULT 'False',
  `fs_created` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `fs_last_modified` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `images`
--

CREATE TABLE `images` (
  `image_id` int(11) NOT NULL,
  `image_name` varchar(200) NOT NULL,
  `image_desc` text NOT NULL,
  `image_animal_name` varchar(200) NOT NULL,
  `image_catagory` varchar(100) NOT NULL,
  `image_file` text NOT NULL,
  `image_file_small` text NOT NULL,
  `image_date_added` timestamp NOT NULL DEFAULT current_timestamp(),
  `admin_name` varchar(200) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notices`
--

CREATE TABLE `notices` (
  `nc_id` int(11) NOT NULL,
  `nc_title` varchar(100) NOT NULL,
  `nc_text` text NOT NULL,
  `nc_active` enum('False','True') NOT NULL DEFAULT 'False',
  `nc_created` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `nc_modified` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pending_email`
--

CREATE TABLE `pending_email` (
  `email_id` int(11) NOT NULL,
  `unique_link` text NOT NULL,
  `contact_name` varchar(255) NOT NULL,
  `contact_email` varchar(255) NOT NULL,
  `contact_phone` varchar(20) NOT NULL,
  `contact_msg` text NOT NULL,
  `contact_ip` varchar(45) NOT NULL,
  `created` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `rhosyn_news`
--

CREATE TABLE `rhosyn_news` (
  `ID` int(11) NOT NULL,
  `publish_date` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `title` varchar(250) NOT NULL,
  `content` text NOT NULL,
  `created_by` varchar(250) NOT NULL,
  `last_modified_by` varchar(250) NOT NULL,
  `creation_date` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `last_modified_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `about_rhosyn`
--
ALTER TABLE `about_rhosyn`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `dogsAddInfo`
--
ALTER TABLE `dogsAddInfo`
  ADD PRIMARY KEY (`dogID`);

--
-- Indexes for table `dogsBreedArticles`
--
ALTER TABLE `dogsBreedArticles`
  ADD PRIMARY KEY (`pid`);

--
-- Indexes for table `dogsFAQ`
--
ALTER TABLE `dogsFAQ`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_cat` (`id_cat`);

--
-- Indexes for table `dogsFemales`
--
ALTER TABLE `dogsFemales`
  ADD PRIMARY KEY (`dogID`);

--
-- Indexes for table `dogsInfo`
--
ALTER TABLE `dogsInfo`
  ADD PRIMARY KEY (`dogID`),
  ADD KEY `Name` (`Name`),
  ADD KEY `Sire` (`Sire`),
  ADD KEY `Dam` (`Dam`),
  ADD KEY `activated` (`activated`);

--
-- Indexes for table `dogsmanagement`
--
ALTER TABLE `dogsmanagement`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `dogsPhoto`
--
ALTER TABLE `dogsPhoto`
  ADD PRIMARY KEY (`PhotoID`),
  ADD KEY `DogName` (`DogName`,`PhotoClass`),
  ADD KEY `validated` (`activated`);

--
-- Indexes for table `dogsSlideshows`
--
ALTER TABLE `dogsSlideshows`
  ADD PRIMARY KEY (`slideshow_id`);

--
-- Indexes for table `dogsStudDogs`
--
ALTER TABLE `dogsStudDogs`
  ADD PRIMARY KEY (`dogID`);

--
-- Indexes for table `dogsupncoming`
--
ALTER TABLE `dogsupncoming`
  ADD PRIMARY KEY (`dogID`);

--
-- Indexes for table `dogs_encyclopedia`
--
ALTER TABLE `dogs_encyclopedia`
  ADD PRIMARY KEY (`eid`);

--
-- Indexes for table `dogs_encyclopedia_text`
--
ALTER TABLE `dogs_encyclopedia_text`
  ADD PRIMARY KEY (`tid`),
  ADD KEY `eid` (`eid`),
  ADD KEY `title` (`title`);

--
-- Indexes for table `for_sale`
--
ALTER TABLE `for_sale`
  ADD PRIMARY KEY (`fs_id`);

--
-- Indexes for table `images`
--
ALTER TABLE `images`
  ADD PRIMARY KEY (`image_id`);

--
-- Indexes for table `notices`
--
ALTER TABLE `notices`
  ADD PRIMARY KEY (`nc_id`);

--
-- Indexes for table `pending_email`
--
ALTER TABLE `pending_email`
  ADD PRIMARY KEY (`email_id`);

--
-- Indexes for table `rhosyn_news`
--
ALTER TABLE `rhosyn_news`
  ADD PRIMARY KEY (`ID`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `about_rhosyn`
--
ALTER TABLE `about_rhosyn`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogsBreedArticles`
--
ALTER TABLE `dogsBreedArticles`
  MODIFY `pid` int(10) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogsFAQ`
--
ALTER TABLE `dogsFAQ`
  MODIFY `id` tinyint(4) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogsInfo`
--
ALTER TABLE `dogsInfo`
  MODIFY `dogID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogsmanagement`
--
ALTER TABLE `dogsmanagement`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogsPhoto`
--
ALTER TABLE `dogsPhoto`
  MODIFY `PhotoID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogsSlideshows`
--
ALTER TABLE `dogsSlideshows`
  MODIFY `slideshow_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogs_encyclopedia`
--
ALTER TABLE `dogs_encyclopedia`
  MODIFY `eid` int(10) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dogs_encyclopedia_text`
--
ALTER TABLE `dogs_encyclopedia_text`
  MODIFY `tid` int(10) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `for_sale`
--
ALTER TABLE `for_sale`
  MODIFY `fs_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `images`
--
ALTER TABLE `images`
  MODIFY `image_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notices`
--
ALTER TABLE `notices`
  MODIFY `nc_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pending_email`
--
ALTER TABLE `pending_email`
  MODIFY `email_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `rhosyn_news`
--
ALTER TABLE `rhosyn_news`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
