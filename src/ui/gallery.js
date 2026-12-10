const photos = ['IMG_1521.jpeg', 'IMG_2576.jpeg', 'IMG_4589.jpeg', 'IMG_6840.jpeg'];
const directory = new URL('../../assets/viola/', import.meta.url);
const dialog = document.querySelector('#viola-gallery');
const launcher = document.querySelector('#open-viola-gallery');
const prints = document.querySelector('#gallery-prints');
const viewer = document.querySelector('#gallery-viewer');
const full = document.querySelector('#gallery-photo');
const count = document.querySelector('#gallery-count');
const back = document.querySelector('#gallery-back');
const previous = document.querySelector('#gallery-previous');
const next = document.querySelector('#gallery-next');
let selected = 0;

function showPhoto(index) {
  selected = (index + photos.length) % photos.length;
  prints.hidden = true;
  viewer.hidden = false;
  back.hidden = false;
  full.alt = `Viola 的照片 ${selected + 1}`;
  full.src = new URL(photos[selected], directory).href;
  count.textContent = `${selected + 1} / ${photos.length}`;
}

const thumbnails = photos.map((file, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `放大第 ${index + 1} 张照片`);
  const image = document.createElement('img');
  image.alt = '';
  image.loading = 'lazy';
  image.src = new URL('thumbnails/' + file + '?v=2', directory).href;
  button.append(image);
  button.addEventListener('click', () => {
    showPhoto(index);
    back.focus();
  });
  prints.append(button);
  return button;
});

function showFrame() {
  prints.hidden = false;
  viewer.hidden = true;
  back.hidden = true;
  full.removeAttribute('src');
}

launcher.addEventListener('click', () => {
  if (dialog.open) return;
  showFrame();
  dialog.showModal();
  thumbnails[0].focus();
});
back.addEventListener('click', () => {
  showFrame();
  thumbnails[selected].focus();
});
previous.addEventListener('click', () => showPhoto(selected - 1));
next.addEventListener('click', () => showPhoto(selected + 1));
dialog.addEventListener('keydown', event => {
  if (viewer.hidden) return;
  if (event.key === 'ArrowLeft') showPhoto(selected - 1);
  if (event.key === 'ArrowRight') showPhoto(selected + 1);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  showFrame();
  launcher.focus();
});
