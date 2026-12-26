window.onload = function() {
  // Данные о локациях
  const locationsData = {
    'home': {
      title: 'Дом бабушки и дедушки',
      text: 'Безопасная зона. Здесь Лёша отдыхает, восстанавливает выносливость и планирует свои вылазки. В доме можно поговорить с родственниками и получить новые задания.',
      berries: 'Здесь ягод нет, но это ваш главный штаб.'
    },
    'pine': {
      title: 'Сосновый бор',
      text: 'Светлый, сухой лес с песчаной почвой. Отличное место для первых шагов в сборе ягод. Здесь много солнечных полян.',
      berries: 'Здесь растёт: Земляника.'
    },
    'spruce': {
      title: 'Елово-сосновый лес',
      text: 'Сырой, тенистый лес. Густой подлесок и папоротники. Требует больше выносливости для передвижения, но богат на урожай.',
      berries: 'Здесь растёт: Черника, Голубика.'
    },
    'cutting': {
      title: 'Вырубка и опушки',
      text: 'Заросшие кустарником участки на границе леса и поля. Здесь много солнца и колючих кустов.',
      berries: 'Здесь растёт: Малина, Брусника.'
    },
    'swamp': {
      title: 'Верховое болото',
      text: 'Открытая, топкая местность с кочками. Самая сложная для передвижения локация, которая быстро отнимает силы.',
      berries: 'Здесь растёт: Морошка (самая ценная ягода).'
    }
  };

  const infoTitle = document.getElementById('info-title');
  const infoText = document.getElementById('info-text');
  const infoBerries = document.getElementById('info-berries');
  const buttons = document.querySelectorAll('.map-btn');

  // Проверка, что элементы найдены (чтобы не было ошибок)
  if (!infoTitle || !buttons.length) return;

  buttons.forEach(function(btn) {
    btn.addEventListener('click', function() {
      // 1. Снимаем класс active со всех кнопок
      buttons.forEach(function(b) {
        b.classList.remove('active');
      });
      
      // 2. Добавляем класс active на нажатую
      this.classList.add('active');

      // 3. Получаем ключ локации из data-атрибута
      const locKey = this.getAttribute('data-location');
      const data = locationsData[locKey];

      // 4. Меняем текст
      if (data) {
        infoTitle.textContent = data.title;
        infoText.textContent = data.text;
        infoBerries.textContent = data.berries;
      }
    });
  });
};