// Restore saved theme on page load (run before paint to avoid flash)
(function () {
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }
})();

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');

  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = isDark ? '☀️ Light mode' : '🌙 Dark mode';
}

// Sync button label after DOM is ready
document.addEventListener('DOMContentLoaded', function () {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = document.documentElement.classList.contains('dark');
  btn.textContent = isDark ? '☀️ Light mode' : '🌙 Dark mode';
  btn.addEventListener('click', toggleTheme);
});
