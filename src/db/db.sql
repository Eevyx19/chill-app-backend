create database `chill_app` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */
/*!80016 DEFAULT ENCRYPTION='N' */;

create table `genres` (
  `id` int unsigned not null auto_increment,
`name` varchar(100) default null,
primary key (`id`)
) engine = InnoDB auto_increment = 11 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;

create table `movie_details` (
  `id` int unsigned not null auto_increment,
`movie_id` int unsigned not null,
`duration` smallint unsigned default null,
`cast` json default null,
`film_maker` json default null,
primary key (`id`),
key `fk_movie_details_movie_id` (`movie_id`),
constraint `fk_movie_details_movie_id` foreign key (`movie_id`) references `movies` (`id`) on
delete
    cascade on
    update
        cascade
) engine = InnoDB auto_increment = 16 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;

create table `movie_genres` (
  `id` int unsigned not null auto_increment,
`movie_id` int unsigned not null,
`genre_id` int unsigned not null,
primary key (`id`),
key `fk_movie_genres_genre_id` (`genre_id`),
key `fk_movie_genres_movie_id` (`movie_id`),
constraint `fk_movie_genres_genre_id` foreign key (`genre_id`) references `genres` (`id`),
constraint `fk_movie_genres_movie_id` foreign key (`movie_id`) references `movies` (`id`) on
delete
    cascade on
    update
        cascade
) engine = InnoDB auto_increment = 21 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;

create table `movies` (
  `id` int unsigned not null auto_increment,
`title` varchar(100) not null,
`description` text,
`rating` decimal(2, 1) not null default '0.0',
`age_rating` enum('SU', '13+', '17+', '21+') default null,
`media_type` enum('movie', 'series') not null default 'movie',
`release_year` smallint unsigned default null,
`poster_url` varchar(255) default null,
`backdrop_url` varchar(255) default null,
`is_premium` tinyint(1) not null default '0',
primary key (`id`)
) engine = InnoDB auto_increment = 5 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;

create table `my_lists` (
  `id` int unsigned not null auto_increment,
`user_id` int unsigned not null,
`movie_id` int unsigned not null,
primary key (`id`),
unique key `uq_user_movie` (`user_id`,
`movie_id`),
key `fk_my_lists_movie_id` (`movie_id`),
constraint `fk_my_lists_movie_id` foreign key (`movie_id`) references `movies` (`id`) on
delete
    cascade on
    update
        cascade,
        constraint `fk_my_lists_user_id` foreign key (`user_id`) references `users` (`id`) on
        delete
            cascade on
            update
                cascade
) engine = InnoDB auto_increment = 5 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;

create table `users` (
  `id` int unsigned not null auto_increment,
`username` varchar(50) not null,
`email` varchar(100) not null,
`password` varchar(255) not null,
primary key (`id`),
unique key `uq_username` (`username`)
) engine = InnoDB auto_increment = 2 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
