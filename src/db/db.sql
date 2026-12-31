-- chill_app.genres definition

create table `genres` (
  `id` int unsigned not null auto_increment,
`name` varchar(100) default null,
primary key (`id`)
) engine = InnoDB auto_increment = 11 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
-- chill_app.movies definition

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
) engine = InnoDB auto_increment = 8 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
-- chill_app.users definition

create table `users` (
  `id` int unsigned not null auto_increment,
`username` varchar(50) not null,
`email` varchar(100) not null,
`password` varchar(255) not null,
`full_name` varchar(100) not null,
`token` varchar(255) default null,
primary key (`id`),
unique key `uq_username` (`username`)
) engine = InnoDB auto_increment = 7 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
-- chill_app.movie_details definition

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
) engine = InnoDB auto_increment = 19 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
-- chill_app.movie_genres definition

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
) engine = InnoDB auto_increment = 35 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
-- chill_app.my_lists definition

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
) engine = InnoDB auto_increment = 6 default CHARSET = utf8mb4 collate = utf8mb4_0900_ai_ci;
