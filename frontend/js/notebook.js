document.addEventListener('DOMContentLoaded', function () {
  const checkboxes = document.querySelectorAll('.berry-check');
  const progressEl = document.getElementById('notebook-progress');
  const total = checkboxes.length;

  function updateProgress() {
    let checked = 0;
    checkboxes.forEach(function (cb) {
      if (cb.checked) checked++;
    });
    const percent = Math.round((checked / total) * 100);
    progressEl.textContent =
      'Открыто ' + checked + ' из ' + total + ' (' + percent + '%)';
  }

  checkboxes.forEach(function (cb) {
    cb.addEventListener('change', updateProgress);
  });

  updateProgress();
});