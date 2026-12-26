document.addEventListener('DOMContentLoaded', function() {
  const headerHTML = `
    <header class="site-header">
      <div class="header-container">
        <div class="logo">
          <h1>Silvanberry</h1>
          <span>Лесной справочник</span>
        </div>
        <nav class="main-nav">
          <a href="index.html">Главная</a>
          <a href="locations.html">Локации</a>
          <a href="berries.html">Ягоды</a>
          <a href="inventory.html">Инвентарь</a>
          <a href="profile.html">Профиль</a>
        </nav>
      </div>
    </header>
  `;

  const footerHTML = `
    <footer>
      <p>Silvanberry — учебный проект по веб-программированию</p>
    </footer>
  `;

  // Вставляем хедер и футер
  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  document.body.insertAdjacentHTML('beforeend', footerHTML);
});