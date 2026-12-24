const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const MovieDetail = require("./movieDetail");

const Movie = sequelize.define('Movies', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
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

module.exports = Movie