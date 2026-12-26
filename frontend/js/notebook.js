
document.addEventListener('DOMContentLoaded', async function () {
    const checkboxes = document.querySelectorAll('.berry-check');
    const progressEl = document.getElementById('notebook-progress');

    const userId = 1;

    // Обновление прогресса блокнота
    function updateProgress() {
        const checked = document.querySelectorAll(
            '.berry-check:checked'
        ).length;

        const total = checkboxes.length;
        const percent = total > 0
            ? Math.round((checked / total) * 100)
            : 0;

        if (progressEl) {
            progressEl.textContent =
                'Открыто ' + checked + ' из ' + total +
                ' (' + percent + '%)';
        }
    }

    // Получаем список открытых ягод из базы
    async function loadDiscoveries() {
        try {
            const response = await fetch(
                `/api/discoveries/user/${userId}`
            );

            if (!response.ok) {
                throw new Error('Не удалось загрузить открытия');
            }

            const discoveries = await response.json();

            const discoveredIds = discoveries.map(item =>
                String(item.berry_id)
            );

            checkboxes.forEach(function (checkbox) {
                const berryId = checkbox.dataset.berryId;

                checkbox.checked = discoveredIds.includes(
                    String(berryId)
                );

                // Уже открытые ягоды нельзя закрыть повторно
                checkbox.disabled = checkbox.checked;
            });

            updateProgress();

        } catch (error) {
            console.error('Ошибка загрузки блокнота:', error);
        }
    }

    // Сохраняем новое открытие
    checkboxes.forEach(function (checkbox) {
        checkbox.addEventListener('change', async function () {
            if (!checkbox.checked) {
                return;
            }

            const berryId = checkbox.dataset.berryId;

            try {
                const response = await fetch('/api/discoveries', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: userId,
                        berryId: berryId
                    })
                });

                if (!response.ok) {
                    throw new Error('Не удалось сохранить открытие');
                }

                checkbox.disabled = true;
                updateProgress();

            } catch (error) {
                console.error('Ошибка сохранения открытия:', error);

                checkbox.checked = false;

                alert('Не удалось сохранить открытие ягоды.');
                updateProgress();
            }
        });
    });

    await loadDiscoveries();
});
