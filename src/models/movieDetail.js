const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieDetail = sequelize.define('MovieDetail', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    movieId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false
    },
    duration: {
        type: DataTypes.SMALLINT.UNSIGNED,
        allowNull: true
    },
    cast: {
        type: DataTypes.JSON,
        allowNull: true
    },
    filmMaker: {
        type: DataTypes.JSON,
        allowNull: true
    }
}, {
    tableName: 'movie_details',
    underscored: true,
    timestamps: false
})


module.exports = MovieDetail