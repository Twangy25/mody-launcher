import type { AuthError, User } from '@supabase/supabase-js';
import { openUrl } from '@tauri-apps/plugin-opener';
import { supabase } from './supabase';
import { SUPABASE_URL, SITE_URL } from './config';
import { getInitials } from './shared';

type Profile = { id: string; username: string | null; avatar_url: string | null };

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const profileBtn = $<HTMLButtonElement>('profileBtn');
const profileIcon = $<HTMLElement>('profileIcon');
const profileAvatar = $<HTMLElement>('profileAvatar');
const userMenu = $<HTMLElement>('userMenu');
const menuAvatar = $<HTMLElement>('menuAvatar');
const menuName = $<HTMLElement>('menuName');
const menuEmail = $<HTMLElement>('menuEmail');
const logoutBtn = $<HTMLButtonElement>('logoutBtn');

const loginModal = $<HTMLElement>('loginModal');
const loginForm = $<HTMLFormElement>('loginForm');
const loginEmail = $<HTMLInputElement>('loginEmail');
const loginPassword = $<HTMLInputElement>('loginPassword');
const loginMessage = $<HTMLElement>('loginMessage');
const loginSubmit = $<HTMLButtonElement>('loginSubmit');
const togglePassword = $<HTMLButtonElement>('togglePassword');
const registerLink = $<HTMLButtonElement>('registerLink');

const AVATARS_URL_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/avatars/`;

let user: User | null = null;
let profile: Profile | null = null;

// ---------- Отображение ----------

function displayName(): string {
  const metaName = user?.user_metadata?.username as string | undefined;
  return profile?.username || metaName || user?.email?.split('@')[0] || 'Пользователь';
}

// Принимаем только картинки из нашего бакета avatars
function isSafeAvatarUrl(url: string | null | undefined): url is string {
  return typeof url === 'string' && url.startsWith(AVATARS_URL_PREFIX) && !/['"()\s<>]/.test(url);
}

function fillAvatar(el: HTMLElement, url: string | null | undefined, name: string) {
  el.replaceChildren();
  if (isSafeAvatarUrl(url)) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    el.appendChild(img);
  } else {
    el.textContent = getInitials(name);
  }
}

function render() {
  const loggedIn = !!user;
  profileBtn.classList.toggle('is-logged-in', loggedIn);
  profileIcon.classList.toggle('hidden', loggedIn);
  profileAvatar.classList.toggle('hidden', !loggedIn);

  if (!loggedIn) {
    closeMenu();
    return;
  }
  const name = displayName();
  fillAvatar(profileAvatar, profile?.avatar_url, name);
  fillAvatar(menuAvatar, profile?.avatar_url, name);
  menuName.textContent = name;
  menuEmail.textContent = user?.email ?? '';
  profileBtn.title = name;
}

// ---------- Меню профиля ----------

function closeMenu() {
  userMenu.classList.add('hidden');
}

profileBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!user) {
    openLogin();
    return;
  }
  userMenu.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!userMenu.contains(e.target as Node)) closeMenu();
});

logoutBtn.addEventListener('click', async () => {
  closeMenu();
  const { error } = await supabase.auth.signOut();
  if (error) console.error('Ошибка выхода:', error);
});

// ---------- Окно входа ----------

function openLogin() {
  setMessage('');
  loginModal.classList.add('is-open');
  loginModal.setAttribute('aria-hidden', 'false');
  loginEmail.focus();
}

function closeLogin() {
  loginModal.classList.remove('is-open');
  loginModal.setAttribute('aria-hidden', 'true');
  loginForm.reset();
  setMessage('');
  setPasswordVisible(false);
}

function setMessage(text: string) {
  loginMessage.textContent = text;
  loginMessage.classList.toggle('hidden', !text);
}

function setPasswordVisible(visible: boolean) {
  loginPassword.type = visible ? 'text' : 'password';
  togglePassword.setAttribute('aria-label', visible ? 'Скрыть пароль' : 'Показать пароль');
}

loginModal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeLogin));

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (loginModal.classList.contains('is-open')) closeLogin();
  else closeMenu();
});

togglePassword.addEventListener('click', () => setPasswordVisible(loginPassword.type === 'password'));

registerLink.addEventListener('click', () => {
  openUrl(SITE_URL).catch((err) => console.error('Не удалось открыть сайт:', err));
});

function authErrorText(error: AuthError): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Неверная почта или пароль.';
    case 'email_not_confirmed':
      return 'Почта не подтверждена. Открой письмо от MODY и перейди по ссылке в нём.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Слишком много попыток. Подожди немного и попробуй снова.';
  }
  if (error.name === 'AuthRetryableFetchError' || /fetch|network/i.test(error.message)) {
    return 'Нет соединения с сервером. Проверь интернет и попробуй снова.';
  }
  return 'Не получилось войти. Попробуй ещё раз чуть позже.';
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMessage('');
  loginSubmit.disabled = true;
  loginSubmit.textContent = 'Входим…';
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.value.trim(),
      password: loginPassword.value,
    });
    if (error) {
      setMessage(authErrorText(error));
      return;
    }
    closeLogin();
  } catch (err) {
    console.error('Ошибка входа:', err);
    setMessage('Не получилось войти. Проверь соединение и попробуй ещё раз.');
  } finally {
    loginSubmit.disabled = false;
    loginSubmit.textContent = 'Войти';
  }
});

// ---------- Сессия и профиль ----------

async function loadProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, avatar_url')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    console.error('Не удалось загрузить профиль:', error);
    return;
  }
  if (user?.id !== userId) return; // за это время вышли или сменили аккаунт
  profile = data;
  render();
}

// Срабатывает при старте (восстановление сессии), входе, выходе и обновлении токена
supabase.auth.onAuthStateChange((_event, session) => {
  const next = session?.user ?? null;
  const changed = next?.id !== user?.id;
  user = next;
  if (changed) profile = null;
  render();
  // Запросы к базе внутри этого колбэка не ждём напрямую, чтобы не словить взаимоблокировку
  if (next && changed) setTimeout(() => loadProfile(next.id), 0);
});

render();
