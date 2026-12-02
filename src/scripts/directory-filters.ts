const filterBtns = Array.from(
  document.querySelectorAll<HTMLButtonElement>('.dir-filter-btn')
);
const searchInput = document.getElementById('dir-search') as HTMLInputElement | null;
const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-hub-section]'));
const cards = Array.from(document.querySelectorAll<HTMLElement>('.dir-card'));

let activeHub = 'all';
let query = '';

function applyFilter(): void {
  for (const card of cards) {
    const hub = card.dataset.hub;
    const text = card.dataset.search || '';
    const matchHub = activeHub === 'all' || hub === activeHub;
    const matchQuery = !query || text.includes(query);
    card.classList.toggle('hidden', !(matchHub && matchQuery));
  }

  for (const section of sections) {
    const sectionHub = section.dataset.hubSection;
    const visibleCards = section.querySelectorAll('.dir-card:not(.hidden)').length;
    const matchHub = activeHub === 'all' || sectionHub === activeHub;
    section.classList.toggle('hidden', !(matchHub && visibleCards > 0));
  }
}

for (const btn of filterBtns) {
  btn.addEventListener('click', () => {
    activeHub = btn.dataset.filter || 'all';
    for (const other of filterBtns) {
      const on = other === btn;
      other.classList.toggle('border-cyan-400', on);
      other.classList.toggle('bg-cyan-500/15', on);
      other.classList.toggle('text-cyan-200', on);
      other.classList.toggle('border-slate-700', !on);
      other.classList.toggle('bg-[#111827]', !on);
      other.classList.toggle('text-slate-300', !on);
    }
    applyFilter();
  });
}

if (searchInput) {
  searchInput.addEventListener('input', () => {
    query = searchInput.value.trim().toLowerCase();
    applyFilter();
  });
}
