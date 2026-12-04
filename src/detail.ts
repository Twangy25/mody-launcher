import { gameGradient } from './games';
import { el, formatDate, formatSize, getInitials, safeImages, type Mod } from './shared';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const modal = $('modDetailModal');
const box = modal.querySelector('.modal__box--detail') as HTMLElement;
const galleryMain = $('detailGalleryMain');
const galleryThumbs = $('detailGalleryThumbs');
const tabButtons = modal.querySelectorAll<HTMLButtonElement>('.detail-tabs button');
const tabPanes = modal.querySelectorAll<HTMLElement>('.tab-pane');

let gallery: string[] = [];
let lastFocused: HTMLElement | null = null;

function setText(id: string, text: string) {
  $(id).textContent = text;
}

function setMainImage(src: string) {
  galleryMain.style.background = `url("${src}") center / cover no-repeat`;
}

// Галерея: большое фото + превью. Без фото показываем градиент игры.
function setGallery(images: string[], gradient: string) {
  gallery = images;
  galleryThumbs.replaceChildren();
  if (!images.length) {
    galleryMain.style.background = gradient;
    galleryThumbs.classList.add('hidden');
    return;
  }
  setMainImage(images[0]);
  images.forEach((src, i) => {
    const thumb = el('div', i === 0 ? 'thumb active' : 'thumb');
    thumb.dataset.index = String(i);
    thumb.style.background = `url("${src}") center / cover no-repeat`;
    galleryThumbs.appendChild(thumb);
  });
  galleryThumbs.classList.toggle('hidden', images.length < 2);
}

galleryThumbs.addEventListener('click', (e) => {
  const thumb = (e.target as HTMLElement).closest<HTMLElement>('.thumb');
  const src = thumb ? gallery[Number(thumb.dataset.index)] : undefined;
  if (!thumb || !src) return;
  setMainImage(src);
  galleryThumbs.querySelectorAll('.thumb').forEach((t) => t.classList.toggle('active', t === thumb));
});

function activateTab(name: string) {
  tabButtons.forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  tabPanes.forEach((p) => p.classList.toggle('active', p.id === `tab-${name}`));
}
tabButtons.forEach((b) => b.addEventListener('click', () => activateTab(b.dataset.tab ?? 'overview')));

function fill(mod: Mod) {
  const game = mod.game || 'Игра';
  const category = mod.category || 'Разное';
  const title = mod.title || 'Без названия';
  const author = mod.author || 'Автор';
  const version = mod.version || '—';
  const gameVersions = mod.game_versions || '';
  const size = formatSize(mod.file_size);

  setText('detailBreadcrumbGame', game);
  setText('detailBreadcrumbCategory', category);
  setText('detailBreadcrumbTitle', title);
  setText('detailGame', game);
  setText('detailTitle', title);
  setText('detailDesc', mod.description || 'Описание отсутствует.');
  setText('detailAuthor', author);
  setText('detailAuthorAvatar', getInitials(author));
  setText('detailCategory', category);
  setText('detailVersion', version);
  setText('detailGameVersions', gameVersions || '—');
  setText('detailSize', size || '—');

  setText('updateVersion', version);
  setText('updateDate', formatDate(mod.updated_at || mod.created_at) || 'Недавно');
  setText('widgetGame', game);
  setText('widgetGameVersions', gameVersions || 'Не указано');

  setText('descriptionText', mod.full_description || mod.description || 'Автор не добавил подробное описание.');
  setText('installText', mod.install_notes || 'Автор не добавил инструкцию по установке.');
  setText('fileItemLabel', `${mod.file_name || 'Архив мода'}${size ? ` · ${size}` : ''}`);

  setGallery(safeImages(mod), gameGradient(mod.game));
}

export function openModDetail(mod: Mod, opener?: HTMLElement) {
  lastFocused = opener ?? null;
  fill(mod);
  activateTab('overview');
  box.scrollTop = 0;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  $<HTMLButtonElement>('detailClose').focus();
}

function closeModDetail() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  lastFocused?.focus();
  lastFocused = null;
}

modal.querySelectorAll('[data-close]').forEach((n) => n.addEventListener('click', closeModDetail));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModDetail();
});
