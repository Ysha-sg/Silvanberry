
document.addEventListener('DOMContentLoaded', async function () {
  const USER_ID = 1;

  const loading = document.getElementById('profile-loading');
  const errorEl = document.getElementById('profile-error');
  const content = document.getElementById('profile-content');

  function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = value;
    }
  }

  function formatMoney(value) {
    return Number(value || 0).toFixed(2);
  }

  // Названия статусов
  function getStatusName(status) {
    const statuses = {
      available: 'Доступно',
      in_progress: 'В процессе',
      completed: '✓ Выполнено'
    };

    return statuses[status] || status;
  }

  // Создание карточки задания
  function createQuestCard(quest) {
    const isCompleted = quest.status === 'completed';

    const questElement = document.createElement('div');
    questElement.className = isCompleted
      ? 'quest-item completed'
      : 'quest-item';

    const title = document.createElement('h4');
    title.textContent = quest.title;

    const description = document.createElement('p');
    description.textContent = quest.description;

    const giver = document.createElement('p');
    giver.textContent = 'Кто выдал: ' + quest.giver;

    const status = document.createElement('p');
    status.className = 'quest-status';
    status.textContent = getStatusName(quest.status);

    questElement.appendChild(title);
    questElement.appendChild(description);
    questElement.appendChild(giver);

    // Прогресс задания
    if (
      quest.status === 'in_progress' &&
      Number(quest.required_quantity) > 0
    ) {
      const progress = document.createElement('p');

      progress.textContent =
        'Собрано: ' +
        Number(quest.current_quantity || 0) +
        ' / ' +
        Number(quest.required_quantity);

      questElement.appendChild(progress);
    }

    // Награда
    if (quest.reward_description) {
      const reward = document.createElement('p');
      reward.textContent = 'Награда: ' + quest.reward_description;
      questElement.appendChild(reward);
    }

    questElement.appendChild(status);

    return questElement;
  }

  // Отображение заданий
  
function renderQuests(quests) {
  const questsList = document.getElementById('quests-list');

  if (!questsList) return;

  questsList.innerHTML = '';

  // Основные задания
  const mainQuests = quests.filter(function (quest) {
    return quest.quest_type === 'main' &&
           quest.status !== 'locked';
  });

  // Дополнительные задания сортируем по порядку
  const sideQuests = quests
    .filter(function (quest) {
      return quest.quest_type === 'side';
    })
    .sort(function (a, b) {
      return a.sequence_number - b.sequence_number;
    });

  // Основная история
  function createQuestSection(title, questsInSection) {
    if (questsInSection.length === 0) return;

    const heading = document.createElement('h4');
    heading.textContent = title;
    heading.style.cssText =
      'color: #3f5c3a; margin: 20px 0 12px; font-size: 18px;';

    questsList.appendChild(heading);

    questsInSection.forEach(function (quest) {
      questsList.appendChild(createQuestCard(quest));
    });
  }

  createQuestSection('Основная история', mainQuests);

  // Проверяем выполнение первого основного задания
  const firstMainQuest = quests.find(function (quest) {
    return quest.quest_type === 'main' &&
           Number(quest.sequence_number) === 1;
  });

  const sideUnlocked = firstMainQuest &&
                       firstMainQuest.status === 'completed';

  // Дополнительные задания открываются по очереди
  const visibleSideQuests = [];

  if (sideUnlocked) {
    for (const quest of sideQuests) {

      // Заблокированные задания не показываем
      if (quest.status === 'locked') {
        break;
      }

      visibleSideQuests.push(quest);

      // Если задание ещё не выполнено,
      // следующие пока остаются скрытыми
      if (quest.status !== 'completed') {
        break;
      }
    }
  }

  createQuestSection(
    'Дополнительные задания',
    visibleSideQuests
  );

  if (mainQuests.length === 0 && visibleSideQuests.length === 0) {
    questsList.textContent = 'Пока нет доступных заданий.';
  }
}


  try {
    const [
      userResponse,
      inventoryResponse,
      questsResponse,
      salesResponse
    ] = await Promise.all([
      fetch(`/api/users/${USER_ID}`),
      fetch(`/api/inventory/${USER_ID}`),
      fetch(`/api/quests/user/${USER_ID}`),
      fetch(`/api/sales/user/${USER_ID}`)
    ]);

    if (
      !userResponse.ok ||
      !inventoryResponse.ok ||
      !questsResponse.ok ||
      !salesResponse.ok
    ) {
      throw new Error('Не удалось загрузить данные профиля.');
    }

    const user = await userResponse.json();
    const inventory = await inventoryResponse.json();
    const quests = await questsResponse.json();
    const sales = await salesResponse.json();

    // Основная информация
    setText('player-name', user.display_name);
    setText('player-day', user.game_day);
    setText('player-balance', formatMoney(user.balance));
    setText('player-stamina', user.stamina);

    // Количество ягод в инвентаре
    const berryCount = inventory.reduce(function (sum, berry) {
      return sum +
        Number(berry.ripe_quantity || 0) +
        Number(berry.unripe_quantity || 0);
    }, 0);

    setText('player-berries', berryCount);

    // Общая сумма завершённых продаж
    const earned = sales.reduce(function (sum, sale) {
      return sum + Number(sale.total_price || 0);
    }, 0);

    setText('player-earned', formatMoney(earned));

    // Статистика заданий
    const completedQuests = quests.filter(function (quest) {
      return quest.status === 'completed';
    }).length;

    const assignedQuests = quests.filter(function (quest) {
      return quest.status !== 'locked';
    }).length;

    setText('player-quests', assignedQuests);
    setText('player-completed', completedQuests);

    // Отображение заданий
    renderQuests(quests);

    loading.style.display = 'none';
    content.style.display = 'flex';

  } catch (error) {
    console.error('Ошибка загрузки профиля:', error);

    loading.style.display = 'none';
    errorEl.textContent =
      'Не удалось загрузить профиль. Проверьте, запущен ли сервер.';
    errorEl.style.display = 'block';
  }
});
