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