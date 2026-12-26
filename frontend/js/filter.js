
document.addEventListener('DOMContentLoaded', async function () {
  const berryList = document.getElementById('berry-list');
  const berryStatus = document.getElementById('berry-status');
  const filterButtons = document.querySelectorAll('.filter-btn');

  let berries = [];
  let currentDifficulty = 'all';

  // Реальные названия изображений из папки frontend/img
  const berryImages = {
    strawberry: 'img/strawberry.png',
    raspberry: 'img/raspberry.png',
    cloudberry: 'img/cloudberry.png',
    blueberry: 'img/blueberry.png',
    bilberry: 'img/bilberry.png',
    lingonberry: 'img/cranberry.png'
  };

  function getDifficulty(value) {
    if (value <= 1) return 'easy';
    if (value <= 3) return 'medium';
    return 'hard';
  }

  function getDifficultyName(value) {
    if (value === 'easy') return 'Лёгкая';
    if (value === 'medium') return 'Средняя';
    return 'Сложная';
  }

  function createBerryCard(berry) {
    const difficulty = getDifficulty(berry.difficulty);

    const image = berryImages[berry.slug] || berry.image_path;

    const locations = berry.locations.length
      ? berry.locations.join(', ')
      : 'Места произрастания не указаны';

    return `
      <article class="card berry berry-card"
               data-difficulty="${difficulty}">

        <img
          src="${image}"
          alt="${berry.name}"
          onerror="this.style.display='none'"
        >

        <span class="difficulty-label difficulty-${difficulty}">
          Сложность: ${getDifficultyName(difficulty)}
        </span>

        <h3>${berry.name}</h3>

        <p>${berry.description || 'Описание пока отсутствует.'}</p>

        <div class="berry-meta">
          <p>
            <strong>Как выглядит:</strong><br>
            ${berry.appearance || 'Информация отсутствует.'}
          </p>

          <p>
            <strong>Полезные свойства:</strong><br>
            ${berry.useful_properties || 'Информация отсутствует.'}
          </p>

          <p>
            <strong>Где растёт:</strong><br>
            ${locations}
          </p>

          <p>
            <strong>Сезон сбора:</strong>
            ${berry.season || 'Не указан'}
          </p>

          <p class="berry-price">
            Базовая цена: ${Number(berry.base_price).toFixed(0)} ₽
          </p>
        </div>
      </article>
    `;
  }

  function renderBerries() {
    const filteredBerries = berries.filter(berry => {
      return currentDifficulty === 'all' ||
        getDifficulty(berry.difficulty) === currentDifficulty;
    });

    berryList.innerHTML = filteredBerries
      .map(createBerryCard)
      .join('');

    if (filteredBerries.length === 0) {
      berryList.innerHTML = '<p>Ягод с такой сложностью пока нет.</p>';
    }
  }

  // Кнопки фильтрации
  filterButtons.forEach(button => {
    button.addEventListener('click', function () {
      filterButtons.forEach(btn => btn.classList.remove('active'));

      this.classList.add('active');
      currentDifficulty = this.dataset.difficulty;

      renderBerries();
    });
  });

  // Получение ягод из базы данных
  try {
    const response = await fetch('/api/berries');

    if (!response.ok) {
      throw new Error('Сервер не смог загрузить ягоды');
    }

    berries = await response.json();

    berryStatus.style.display = 'none';
    renderBerries();

  } catch (error) {
    console.error('Ошибка загрузки ягод:', error);

    berryStatus.className = 'berry-error';
    berryStatus.textContent =
      'Не удалось загрузить справочник ягод. Проверь подключение к серверу.';
  }
});
