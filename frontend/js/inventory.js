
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

      const nameCell = document.createElement('td');
      nameCell.textContent = name;

      const quantityCell = document.createElement('td');
      quantityCell.textContent =
        `${ripe} спелых / ${unripe} неспелых`;

      const priceCell = document.createElement('td');
      priceCell.className = 'berry-price';

      const totalCell = document.createElement('td');
      totalCell.className = 'berry-total';

      row.appendChild(nameCell);
      row.appendChild(quantityCell);
      row.appendChild(priceCell);
      row.appendChild(totalCell);

      inventoryBody.appendChild(row);
    });

    updatePrices();
  }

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
    let ripeCount = 0;

    const rows = inventoryBody.querySelectorAll('tr');

    rows.forEach(function (row, index) {
      const berry = inventory[index];

      const ripe = Number(berry.ripe_quantity || 0);
      const price = getPrice(berry, buyerId);
      const sum = ripe * price;

      row.querySelector('.berry-price').textContent =
        price.toFixed(2) + ' руб.';

      row.querySelector('.berry-total').textContent =
        sum.toFixed(2) + ' руб.';

      totalPrice += sum;
      ripeCount += ripe;
    });

    totalPriceEl.textContent = totalPrice.toFixed(2);

    sellButton.disabled = ripeCount === 0 || !buyerId;
  }

  async function sellAllBerries() {
    const buyerId = buyerSelect.value;

    if (!buyerId) {
      alert('Сначала выберите закупщика.');
      return;
    }

    const confirmed = confirm(
      'Вы действительно хотите продать все спелые ягоды?'
    );

    if (!confirmed) {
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
          buyerId: Number(buyerId)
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

      sellButton.disabled = false;
      sellButton.textContent = 'Продать всё';
    }
  }

  buyerSelect.addEventListener('change', updatePrices);
  sellButton.addEventListener('click', sellAllBerries);

  loadData();
});
