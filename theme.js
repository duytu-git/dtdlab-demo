// Restore saved theme immediately (before paint) to prevent flash of wrong theme
(function () {
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }
})();

function applyTheme(dark) {
  const html = document.documentElement;
  if (dark) {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }
  localStorage.setItem('theme', dark ? 'dark' : 'light');

  // Update toggle button label if present (index.html)
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = dark ? '☀️ Light mode' : '🌙 Dark mode';

  // Update toggle checkbox if present (settings.html)
  const checkbox = document.getElementById('dark-mode-toggle');
  if (checkbox) checkbox.checked = dark;

  // Update state label if present (settings.html)
  const stateLabel = document.getElementById('dark-mode-state');
  if (stateLabel) stateLabel.textContent = dark ? 'On' : 'Off';
}

function toggleTheme() {
  applyTheme(!document.documentElement.classList.contains('dark'));
}

document.addEventListener('DOMContentLoaded', function () {
  const isDark = document.documentElement.classList.contains('dark');

  // Bind toggle button (index.html)
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.textContent = isDark ? '☀️ Light mode' : '🌙 Dark mode';
    btn.addEventListener('click', toggleTheme);
  }

  // Bind checkbox toggle (settings.html)
  const checkbox = document.getElementById('dark-mode-toggle');
  if (checkbox) {
    checkbox.checked = isDark;
    checkbox.addEventListener('change', function () {
      applyTheme(checkbox.checked);
    });
  }

  // Sync state label (settings.html)
  const stateLabel = document.getElementById('dark-mode-state');
  if (stateLabel) stateLabel.textContent = isDark ? 'On' : 'Off';
});
