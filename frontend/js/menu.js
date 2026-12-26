
document.addEventListener('DOMContentLoaded', function() {
  const headerHTML = `
    <header class="site-header">
      <div class="header-container">

        <a href="index.html"
           class="logo"
           style="text-decoration: none; color: inherit;">

          <h1>Silvanberry</h1>
          <span>Лесной справочник</span>

        </a>

        <nav class="main-nav">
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

  // Вставляем шапку и подвал
  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  document.body.insertAdjacentHTML('beforeend', footerHTML);

  // Определяем текущую страницу
  let currentPage = window.location.pathname.split('/').pop();

  if (!currentPage || currentPage === '') {
    currentPage = 'index.html';
  }

  // Выделяем активный пункт меню
  const navLinks = document.querySelectorAll('.main-nav a');

  navLinks.forEach(function(link) {
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });
});
