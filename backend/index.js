const express = require('express');
const path = require('path');
const routes = require('./routes');
const sequelize = require('./config/database');

const User = require('./models/User');
const Location = require('./models/Location');
const Berry = require('./models/Berry');
const Inventory = require('./models/Inventory');

Location.hasMany(Berry, { foreignKey: 'locationId' });
Berry.belongsTo(Location, { foreignKey: 'locationId' });

User.belongsToMany(Berry, { through: Inventory, foreignKey: 'userId' });
Berry.belongsToMany(User, { through: Inventory, foreignKey: 'berryId' });

const app = express();
const PORT = 3000;

app.use(express.json()); 
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use('/', routes);

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Подключение к PostgreSQL успешно.');

    await sequelize.sync({ force: true }); 
    
    const count = await User.count();
    if (count === 0) {
      const polina = await User.create({ name: 'Полина', role: 'Главный тестировщик', progress: 'Собрано 5 из 6 ягод' });
      const lesha = await User.create({ name: 'Лёша', role: 'Главный герой', progress: 'Собрано 2 из 6 ягод' });
      await User.create({ name: 'Бабушка Лена', role: 'Учитель биологии', progress: 'Все ягоды изучены' });

      const locHome = await Location.create({ name: 'Дом бабушки и дедушки', description: 'Безопасная зона для отдыха', difficulty: 'Безопасно' });
      const locPine = await Location.create({ name: 'Сосновый бор', description: 'Светлый сухой лес', difficulty: 'Легкая' });
      const locSpruce = await Location.create({ name: 'Елово-сосновый лес', description: 'Сырой тенистый лес', difficulty: 'Средняя' });
      const locCutting = await Location.create({ name: 'Вырубка и опушки', description: 'Заросшие кустарником участки', difficulty: 'Средняя' });
      const locSwamp = await Location.create({ name: 'Верховое болото', description: 'Открытая топкая местность', difficulty: 'Сложная' });

      const zem = await Berry.create({ name: 'Земляника', price: 10, difficulty: 'Легкая', locationId: locPine.id });
      const mal = await Berry.create({ name: 'Малина', price: 15, difficulty: 'Легкая', locationId: locCutting.id });
      const cher = await Berry.create({ name: 'Черника', price: 25, difficulty: 'Средняя', locationId: locSpruce.id });
      const gol = await Berry.create({ name: 'Голубика', price: 25, difficulty: 'Средняя', locationId: locSpruce.id });
      const brus = await Berry.create({ name: 'Брусника', price: 30, difficulty: 'Сложная', locationId: locCutting.id });
      await Berry.create({ name: 'Морошка', price: 50, difficulty: 'Сложная', locationId: locSwamp.id });

      await Inventory.bulkCreate([
        { userId: lesha.id, berryId: zem.id, quantity: 5 },
        { userId: lesha.id, berryId: cher.id, quantity: 2 },
        { userId: polina.id, berryId: zem.id, quantity: 10 },
        { userId: polina.id, berryId: mal.id, quantity: 5 },
        { userId: polina.id, berryId: brus.id, quantity: 3 }
      ]);
      console.log('Данные добавлены: Пользователи, Локации, Ягоды и Инвентарь со связями.');
    }
    app.listen(PORT, () => {
      console.log(`Сервер запущен: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Ошибка при запуске:', error);
  }
}
startServer();