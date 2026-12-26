
document.addEventListener('DOMContentLoaded', async function () {
  const status = document.getElementById('location-status');
  const mapStage = document.getElementById('map-stage');
  const hotspotsContainer = document.getElementById('map-hotspots');
  const popup = document.getElementById('map-popup');

  let locations = [];
  let buyers = [];
  let activeHotspot = null;

  // Все кликабельные объекты карты.
  // Координаты указаны в процентах от размеров изображения.
  const mapObjects = [
    // Верхний левый участок — черника и голубика
    {
      type: 'location',
      slug: 'spruce_pine_forest',
      x: 17,
      y: 23
    },

    // Верхний правый участок — земляника
    {
      type: 'location',
      slug: 'pine_forest',
      x: 82,
      y: 23
    },

    // Нижний левый участок — морошка
    {
      type: 'location',
      slug: 'raised_bog',
      x: 17,
      y: 77
    },

    // Нижний правый участок — малина и брусника
    {
      type: 'location',
      slug: 'clearings',
      x: 83,
      y: 77
    },

    // Дом бабушки и дедушки
    {
      type: 'location',
      slug: 'home',
      x: 50,
      y: 52
    },

    // Деревенский закупщик
    {
      type: 'buyer',
      slug: 'village_buyer',
      x: 35,
      y: 51
    },

    // Городской закупщик
    {
      type: 'buyer',
      slug: 'city_buyer',
      x: 69,
      y: 51
    }
  ];

  // Название сложности местности
  function getDifficultyName(value) {
    if (value <= 1) return 'Лёгкая';
    if (value <= 2) return 'Средняя';
    if (value <= 4) return 'Высокая';
    return 'Очень высокая';
  }

  // Создание текстового элемента
  function createText(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) {
      element.className = className;
    }

    return element;
  }

  // Закрытие информационного окна
  function closePopup() {
    popup.style.display = 'none';

    if (activeHotspot) {
      activeHotspot.classList.remove('active');
      activeHotspot.setAttribute('aria-expanded', 'false');
      activeHotspot = null;
    }
  }

  // Кнопка закрытия окна
  function addCloseButton() {
    const closeButton = document.createElement('button');

    closeButton.className = 'popup-close';
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Закрыть');

    closeButton.addEventListener('click', function (event) {
      event.stopPropagation();
      closePopup();
    });

    popup.appendChild(closeButton);
  }

  // Открытие окна рядом с выбранным объектом
  function openPopup(button) {
    if (activeHotspot) {
      activeHotspot.classList.remove('active');
      activeHotspot.setAttribute('aria-expanded', 'false');
    }

    activeHotspot = button;
    activeHotspot.classList.add('active');
    activeHotspot.setAttribute('aria-expanded', 'true');

    popup.style.display = 'block';

    requestAnimationFrame(function () {
      const stageRect = mapStage.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      const popupRect = popup.getBoundingClientRect();

      const centerX =
        buttonRect.left + buttonRect.width / 2 - stageRect.left;

      const centerY =
        buttonRect.top + buttonRect.height / 2 - stageRect.top;

      const popupWidth = popupRect.width;
      const popupHeight = popupRect.height;

      // Сначала пробуем расположить окно справа
      let left = centerX + 18;

      // Если не помещается — переносим влево
      if (left + popupWidth > stageRect.width - 8) {
        left = centerX - popupWidth - 18;
      }

      // Не позволяем окну выходить за границы карты
      left = Math.max(
        8,
        Math.min(left, stageRect.width - popupWidth - 8)
      );

      // Выравниваем окно по вертикали относительно объекта
      let top = centerY - popupHeight / 2;

      top = Math.max(
        8,
        Math.min(top, stageRect.height - popupHeight - 8)
      );

      popup.style.left = left + 'px';
      popup.style.top = top + 'px';
    });
  }

  // Отображение информации о локации
  function showLocation(location, button) {
    popup.innerHTML = '';

    popup.appendChild(
      createText('h3', location.name)
    );

    popup.appendChild(
      createText('p', location.description)
    );

    // Ягоды, которые можно найти в этой местности
    if (location.berries && location.berries.length > 0) {
      popup.appendChild(
        createText(
          'div',
          'Здесь растут: ' + location.berries.join(', ') + '.',
          'popup-berries'
        )
      );
    } else {
      popup.appendChild(
        createText(
          'div',
          location.slug === 'home'
            ? 'Здесь ягод нет, зато это главный штаб Лёши.'
            : 'Здесь пока не указаны места произрастания ягод.',
          'popup-berries'
        )
      );
    }

    // Дополнительная информация
    const meta = createText(
      'div',
      'Сложность местности: ' +
        getDifficultyName(location.difficulty) +
        '\nРасход выносливости: ' +
        location.stamina_cost_per_minute +
        ' ед. в минуту',
      'popup-meta'
    );

    meta.style.whiteSpace = 'pre-line';

    popup.appendChild(meta);

    addCloseButton();
    openPopup(button);
  }

  // Отображение информации о закупщике
  function showBuyer(buyer, button) {
    popup.innerHTML = '';

    popup.appendChild(
      createText('h3', buyer.name)
    );

    if (buyer.description) {
      popup.appendChild(
        createText('p', buyer.description)
      );
    }

    popup.appendChild(
      createText(
        'p',
        'Базовый множитель цены: ×' +
          Number(buyer.base_multiplier || 1).toFixed(2)
      )
    );

    if (Number(buyer.bonus_after_sales) > 0) {
      popup.appendChild(
        createText(
          'p',
          'Бонус после ' +
            buyer.bonus_after_sales +
            ' продаж: +' +
            Number(buyer.bonus_percent || 0) +
            '%'
        )
      );

      popup.appendChild(
        createText(
          'p',
          'Вероятность бонуса: ' +
            Number(buyer.bonus_probability || 0) +
            '%'
        )
      );
    }

    addCloseButton();
    openPopup(button);
  }

  // Создание кликабельных областей карты
  function createHotspots() {
    hotspotsContainer.innerHTML = '';

    mapObjects.forEach(function (object) {
      let item;

      if (object.type === 'location') {
        item = locations.find(function (location) {
          return location.slug === object.slug;
        });
      } else {
        item = buyers.find(function (buyer) {
          return buyer.slug === object.slug;
        });
      }

      if (!item) {
        console.warn(
          'Не найден объект карты:',
          object.slug
        );
        return;
      }

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'map-hotspot';

      button.style.left = object.x + '%';
      button.style.top = object.y + '%';

      button.setAttribute('aria-label', item.name);
      button.setAttribute('aria-expanded', 'false');

      button.addEventListener('click', function (event) {
        event.stopPropagation();

        // Повторное нажатие закрывает окно
        if (activeHotspot === button) {
          closePopup();
          return;
        }

        if (object.type === 'location') {
          showLocation(item, button);
        } else {
          showBuyer(item, button);
        }
      });

      hotspotsContainer.appendChild(button);
    });
  }

  // Загрузка данных из базы данных
  try {
    const [locationsResponse, buyersResponse] = await Promise.all([
      fetch('/api/locations'),
      fetch('/api/buyers')
    ]);

    if (!locationsResponse.ok || !buyersResponse.ok) {
      throw new Error('Не удалось загрузить данные карты.');
    }

    locations = await locationsResponse.json();
    buyers = await buyersResponse.json();

    createHotspots();

    mapStage.style.display = 'block';
    status.style.display = 'none';

  } catch (error) {
    console.error('Ошибка загрузки карты:', error);

    status.className = 'map-error';
    status.textContent =
      'Не удалось загрузить карту. Проверь подключение к серверу.';
  }

  // Нажатие на свободное место карты закрывает окно
  mapStage.addEventListener('click', function (event) {
    if (
      !event.target.closest('.map-hotspot') &&
      !event.target.closest('.map-popup')
    ) {
      closePopup();
    }
  });

  // Нажатие за пределами карты закрывает окно
  document.addEventListener('click', function (event) {
    if (!event.target.closest('#map-stage')) {
      closePopup();
    }
  });

  // Закрытие окна клавишей Escape
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closePopup();
    }
  });

  // Перерасчёт положения окна при изменении размера страницы
  window.addEventListener('resize', function () {
    if (activeHotspot) {
      openPopup(activeHotspot);
    }
  });
});
