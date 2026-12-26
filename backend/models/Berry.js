const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Berry = sequelize.define('Berry', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes.INTEGER 
  },
  difficulty: {
    type: DataTypes.STRING
  },
  locationId: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  timestamps: false
});

module.exports = Berry;