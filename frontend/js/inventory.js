
document.addEventListener('DOMContentLoaded', function () {
  const USER_ID = 1;

  const inventoryContainer = document.getElementById('inventory-container');
  const inventoryBody = document.getElementById('inv-body');
  const inventoryTable = document.getElementById('inv-table');
  const inventoryLoading = document.getElementById('inventory-loading');
  const inventoryError = document.getElementById('inventory-error');
  const emptyMessage = document.getElementById('empty-message');

  const buyerSelect = document.getElementById('buyer-select');
  const buyerInfo = document.getElementById('buyer-info');

  const totalPriceEl = document.getElementById('total-price');
  const totalSection = document.getElementById('total-section');
  const sellButton = document.getElementById('sell-btn');

  let inventory = [];
  let buyers = [];
  let prices = [];

  // Загрузка данных с сервера
  async function loadData() {
    try {
      const [inventoryResponse, buyersResponse, pricesResponse] =
        await Promise.all([
          fetch(`/api/inventory/${USER_ID}`),
          fetch('/api/buyers'),
          fetch('/api/prices')
        ]);

      if (
        !inventoryResponse.ok ||
        !buyersResponse.ok ||
        !pricesResponse.ok
      ) {
        throw new Error('Не удалось получить данные с сервера.');
      }

      inventory = await inventoryResponse.json();
      buyers = await buyersResponse.json();
      prices = await pricesResponse.json();

      renderBuyers();
      renderInventory();

      inventoryLoading.style.display = 'none';

    } catch (error) {
      console.error('Ошибка загрузки инвентаря:', error);

      inventoryLoading.style.display = 'none';
      inventoryError.textContent =
        'Не удалось загрузить инвентарь. Проверьте подключение к серверу.';
      inventoryError.style.display = 'block';
    }
  }

  // Отображение списка закупщиков
  function renderBuyers() {
    buyerSelect.innerHTML = '';

    if (!buyers.length) {
      buyerSelect.innerHTML =
        '<option value="">Закупщики не найдены</option>';

      buyerSelect.disabled = true;
      return;
    }

    buyers.forEach(function (buyer) {
      const option = document.createElement('option');

      option.value = buyer.id;
      option.textContent = buyer.name;

      buyerSelect.appendChild(option);
    });

    buyerSelect.disabled = false;
  }

  // Получение цены ягоды у выбранного закупщика
  function getPrice(berry, buyerId) {
    const priceRecord = prices.find(function (item) {
      return Number(item.berry_id) === Number(berry.berry_id) &&
             Number(item.buyer_id) === Number(buyerId);
    });

    if (priceRecord) {
      return Number(priceRecord.price);
    }

    return Number(berry.base_price || 0);
  }

  // Создание строк таблицы
  function renderInventory() {
    inventoryBody.innerHTML = '';

    if (!inventory.length) {
      inventoryContainer.style.display = 'none';
      emptyMessage.style.display = 'block';
      return;
    }

    inventoryContainer.style.display = 'block';
    emptyMessage.style.display = 'none';

    inventoryTable.style.display = 'table';
    totalSection.style.display = 'block';

    inventory.forEach(function (berry) {
      const row = document.createElement('tr');

      const name = berry.berry_name || berry.name || 'Неизвестная ягода';
      const ripe = Number(berry.ripe_quantity || 0);
      const unripe = Number(berry.unripe_quantity || 0);

      // Название ягоды
      const nameCell = document.createElement('td');
      nameCell.textContent = name;

      // Количество в наличии
      const quantityCell = document.createElement('td');
      quantityCell.textContent =
        `${ripe} спелых / ${unripe} неспелых`;

      // Цена за одну ягоду
      const priceCell = document.createElement('td');
      priceCell.className = 'berry-price';

      // Поле выбора количества для продажи
      const sellCell = document.createElement('td');

      const sellInput = document.createElement('input');
      sellInput.type = 'number';
      sellInput.min = '0';
      sellInput.max = ripe;
      sellInput.value = '0';
      sellInput.disabled = ripe === 0;
      sellInput.className = 'sell-quantity';
      sellInput.dataset.berryId = berry.berry_id;

      sellCell.appendChild(sellInput);

      // Сумма за выбранное количество
      const totalCell = document.createElement('td');
      totalCell.className = 'berry-total';
      totalCell.textContent = '0.00 руб.';

      row.appendChild(nameCell);
      row.appendChild(quantityCell);
      row.appendChild(priceCell);
      row.appendChild(sellCell);
      row.appendChild(totalCell);

      inventoryBody.appendChild(row);
    });

    updatePrices();
  }

  // Пересчёт стоимости при изменении количества
  function updatePrices() {
    const buyerId = buyerSelect.value;

    const selectedBuyer = buyers.find(function (buyer) {
      return Number(buyer.id) === Number(buyerId);
    });

    if (selectedBuyer) {
      buyerInfo.textContent =
        'Выбран закупщик: ' + selectedBuyer.name;
    }

    let totalPrice = 0;
    let selectedCount = 0;

    const rows = inventoryBody.querySelectorAll('tr');

    rows.forEach(function (row, index) {
      const berry = inventory[index];

      const price = getPrice(berry, buyerId);
      const input = row.querySelector('.sell-quantity');

      let quantity = Number(input.value) || 0;
      const maxQuantity = Number(berry.ripe_quantity || 0);

      if (quantity > maxQuantity) {
        quantity = maxQuantity;
        input.value = maxQuantity;
      }

      if (quantity < 0) {
        quantity = 0;
        input.value = 0;
      }

      const sum = quantity * price;

      row.querySelector('.berry-price').textContent =
        price.toFixed(2) + ' руб.';

      row.querySelector('.berry-total').textContent =
        sum.toFixed(2) + ' руб.';

      totalPrice += sum;
      selectedCount += quantity;
    });

    totalPriceEl.textContent = totalPrice.toFixed(2);

    sellButton.disabled = selectedCount === 0 || !buyerId;
  }

  // Продажа выбранных ягод
  async function sellSelectedBerries() {
    const buyerId = buyerSelect.value;

    if (!buyerId) {
      alert('Сначала выберите закупщика.');
      return;
    }

    const items = [];

    const inputs = inventoryBody.querySelectorAll('.sell-quantity');

    inputs.forEach(function (input) {
      const quantity = Number(input.value);

      if (quantity > 0) {
        items.push({
          berryId: Number(input.dataset.berryId),
          quantity: quantity
        });
      }
    });

    if (!items.length) {
      alert('Выберите количество ягод для продажи.');
      return;
    }

    if (!confirm('Вы действительно хотите продать выбранные ягоды?')) {
      return;
    }

    sellButton.disabled = true;
    sellButton.textContent = 'Продаём...';

    try {
      const response = await fetch('/api/sales/sell', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          userId: USER_ID,
          buyerId: Number(buyerId),
          items: items
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Ошибка продажи ягод.');
      }

      let message =
        'Продажа прошла успешно!\n\n' +
        'Закупщик: ' + result.buyer_name + '\n' +
        'Получено: ' + Number(result.total_earned).toFixed(2) + ' руб.\n' +
        'Баланс: ' + Number(result.new_balance).toFixed(2) + ' руб.';

      if (result.bonus_applied) {
        message +=
          '\n\nПолучен бонус закупщика: +' +
          result.bonus_percent + '%!';
      }

      alert(message);

      window.location.reload();

    } catch (error) {
      console.error('Ошибка продажи:', error);

      alert(error.message);

      sellButton.textContent = 'Продать выбранные ягоды';

      updatePrices();
    }
  }

  // Обработчики событий
  buyerSelect.addEventListener('change', updatePrices);

  inventoryBody.addEventListener('input', function (event) {
    if (event.target.classList.contains('sell-quantity')) {
      updatePrices();
    }
  });

  sellButton.addEventListener('click', sellSelectedBerries);

  // Запуск
  loadData();
});
