const { DataTypes } = require('sequelize')
const sequelize = require('../config/db')

const Genre = sequelize.define('Genre', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: true
    }
}, {
    tableName: 'genres',
    timestamps: false
})

module.exports = Genre