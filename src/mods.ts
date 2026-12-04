import { supabase } from './supabase';
import { gameGradient } from './games';
import { openModDetail } from './detail';
import { el, formatSize, safeImages, type Mod } from './shared';

const COLUMNS =
  'id, game, title, description, full_description, install_notes, category, version, game_versions, ' +
  'author, file_name, file_size, images, created_at, updated_at';

const grid = document.getElementById('modsGrid') as HTMLElement;
const count = document.getElementById('modsCount') as HTMLElement;

const NEW_DAYS = 7;

function isNew(mod: Mod): boolean {
  const created = mod.created_at ? new Date(mod.created_at).getTime() : NaN;
  return !Number.isNaN(created) && Date.now() - created < NEW_DAYS * 24 * 60 * 60 * 1000;
}

function createCard(mod: Mod): HTMLElement {
  const card = el('article', 'mod-card');
  card.dataset.id = mod.id;
  card.tabIndex = 0;
  card.setAttribute('role', 'button');

  // Обложка: первое фото мода или градиент игры; слева «Новинка», справа версия
  const cover = el('div', 'mod-card__img');
  const gradient = gameGradient(mod.game);
  const image = safeImages(mod)[0];
  cover.style.background = image ? `url("${image}") center / cover no-repeat, ${gradient}` : gradient;
  cover.append(
    isNew(mod) ? el('span', 'badge badge--accent', 'Новинка') : el('span'),
    mod.version ? el('span', 'badge', `v${mod.version}`) : el('span'),
  );

  const content = el('div', 'mod-card__content');

  const top = el('div', 'mod-card__top');
  top.append(el('span', 'game', mod.game || 'Неизвестная игра'), el('span', 'category', mod.category || 'Разное'));

  const footer = el('div', 'mod-card__footer');
  footer.append(el('span', 'author', mod.author || 'Гость'), el('span', 'size', formatSize(mod.file_size)));

  content.append(
    top,
    el('h3', undefined, mod.title || 'Без названия'),
    el('p', undefined, mod.description || 'Описание отсутствует.'),
    footer,
  );
  card.append(cover, content);

  card.addEventListener('click', () => openModDetail(mod, card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModDetail(mod, card);
    }
  });
  return card;
}

function pluralMods(n: number): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return `${n} мод`;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return `${n} мода`;
  return `${n} модов`;
}

function showNotice(text: string, withRetry = false) {
  grid.replaceChildren();
  count.textContent = '';
  const notice = el('div', 'mods-notice');
  notice.appendChild(el('p', undefined, text));
  if (withRetry) {
    const btn = el('button', 'btn btn--primary', 'Повторить');
    btn.type = 'button';
    btn.addEventListener('click', loadMods);
    notice.appendChild(btn);
  }
  grid.appendChild(notice);
}

async function loadMods() {
  showNotice('Загружаем моды…');
  try {
    const { data, error } = await supabase
      .from('mods')
      .select(COLUMNS)
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) throw error;
    if (!data.length) {
      showNotice('Модов пока нет.');
      return;
    }
    const mods = data as unknown as Mod[];
    grid.replaceChildren(...mods.map(createCard));
    count.textContent = pluralMods(mods.length);
  } catch (err) {
    console.error('Не удалось загрузить моды:', err);
    showNotice('Не удалось загрузить моды. Проверь соединение.', true);
  }
}

loadMods();
