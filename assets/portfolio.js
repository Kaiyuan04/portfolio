'use strict';

const header = document.querySelector('#mainNav');
const menuButton = document.querySelector('#toggle');
const navigation = [...header.querySelectorAll('nav a, .contact-link')];
const sections = navigation.map(link => document.getElementById(link.hash.slice(1)));

function toggleMenu(open) {
  header.classList.toggle('expanded', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '收起导航' : '打开导航');
}

menuButton.addEventListener('click', () => toggleMenu(!header.classList.contains('expanded')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    toggleMenu(false);
    menuButton.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) toggleMenu(false);
});

function updateNavigation() {
  header.classList.toggle('solid', scrollY > 18);
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < innerHeight * .32) active = i;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    active = sections.length - 1;
  }
  navigation.forEach((link, i) => {
    if (active === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', () => {
  if (innerWidth > 740) toggleMenu(false);
  updateNavigation();
});
updateNavigation();

const filters = document.querySelectorAll('[data-filter]');
const groups = document.querySelectorAll('.work-group');
function filterWorks(filter) {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  let count = 0;
  for (const group of groups) {
    group.hidden = filter !== 'all' && group.dataset.type !== filter;
    if (!group.hidden) count += group.querySelectorAll('.work').length;
  }
  document.querySelector('#result-count').textContent = '显示 ' + count + ' 个项目';
  updateNavigation();
}
filters.forEach(button => button.addEventListener('click', () => filterWorks(button.dataset.filter)));

// Keep project links shareable. Back returns to the exact point in the gallery.
const lightbox = document.querySelector('#lightbox');
const preview = lightbox.querySelector('img');
let opener;

function showImage(image) {
  preview.src = image.src;
  preview.alt = image.alt;
  preview.classList.remove('zoomed');
  lightbox.showModal();
  lightbox.scrollTo(0, 0);
}
preview.addEventListener('click', () => {
  preview.classList.toggle('zoomed');
});
lightbox.querySelector('button').addEventListener('click', () => lightbox.close());

function openCase(dialog) {
  dialog.showModal();
  dialog.scrollTop = 0;
}

function dismissCase() {
  if (history.state?.project) {
    history.back();
  } else {
    history.replaceState(null, '', '#works');
    syncProject();
    document.querySelector('#works').scrollIntoView({behavior: 'instant'});
  }
}

function syncProject() {
  if (lightbox.open) lightbox.close();
  const target = document.getElementById(location.hash.slice(1));
  const current = document.querySelector('dialog.case[open]');
  if (current && current !== target) {
    current.querySelector('video')?.pause();
    current.close();
    opener?.focus({preventScroll: true});
  }
  if (target?.matches('dialog.case') && !target.open) openCase(target);
  if (target?.closest('.work-group[hidden]')) {
    filterWorks('all');
    target.scrollIntoView({behavior: 'instant'});
  }
  if (target?.id === 'skills') target.querySelector('details').open = true;
}

document.querySelectorAll('dialog.case').forEach(dialog => {
  dialog.querySelector('.case-top button').addEventListener('click', dismissCase);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismissCase();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dismissCase();
  });
  dialog.querySelectorAll('article img').forEach(image => {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', '查看大图，' + image.alt);
    image.addEventListener('click', () => showImage(image));
    image.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showImage(image);
      }
    });
  });
});

document.querySelectorAll('a[href^="#project-"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    history.pushState({project: true}, '', link.hash);
    syncProject();
  });
});
window.addEventListener('hashchange', syncProject);
syncProject();

const wechat = document.querySelector('#wechat');
const notice = document.querySelector('#notice');
let noticeTimer;
wechat.addEventListener('click', async () => {
  const handle = wechat.querySelector('span');
  try {
    await navigator.clipboard.writeText(handle.textContent.trim());
    notice.textContent = '微信号已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(handle);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = '已选中微信号，请手动复制';
  }
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2400);
});
