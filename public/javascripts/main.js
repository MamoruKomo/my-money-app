(() => {
  const rows = document.querySelectorAll('.item-row');
  rows.forEach((row) => {
    row.addEventListener('click', (e) => {
      // ボタンやリンク操作はそのまま
      if (e.target.closest('a, button, form')) return;
      const id = row.dataset.id;
      if (id) {
        window.location.href = `/items/detail?id=${id}`;
      }
    });
  });
})();
