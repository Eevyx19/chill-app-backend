const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const MovieDetail = require("./movieDetail");
const Genre = require("./genre");

const Movie = sequelize.define('Movie', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    title: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    rating: {
        type: DataTypes.DECIMAL(2, 1),
        allowNull: false,
        defaultValue: 0.0
    },
    ageRating: {
        type: DataTypes.ENUM('SU', '13+', '17+', '21+'),
        allowNull: true
    },
    mediaType: {
        type: DataTypes.ENUM('movie', 'series'),
        allowNull: false
    },
    releaseYear: {
        type: DataTypes.SMALLINT.UNSIGNED,
        allowNull: true
    },
    posterUrl: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    backdropUrl: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    isPremium: {
        type: DataTypes.TINYINT(1),
        allowNull: false,
        defaultValue: 0
    }
}, {
    tableName: 'movies',
    underscored: true,
    timestamps: false
})

Movie.hasOne(MovieDetail, {
    foreignKey: 'movieId',
    as: 'detail',
    onDelete: 'CASCADE'
})

MovieDetail.belongsTo(Movie, {
    foreignKey: 'movieId',
    as: 'movie'
})

Movie.belongsToMany(Genre, {
    through: 'movie_genres',
    foreignKey: 'movie_id',
    otherKey: 'genre_id'
})

Genre.belongsToMany(Movie, {
    through: 'movie_genres',
    foreignKey: 'genre_id',
    otherKey: 'movie_id'
})

module.exports = Movie