// Rooms of Lincoln House: choose a room, then follow an object in it to that part of the site.
const rooms = Array.from(document.querySelectorAll('#homes .room'));
const lists = Array.from(document.querySelectorAll('#homes .room-index ul'));
const caption = document.querySelector('#view-caption');
const controls = document.querySelector('#home-views');
const buttons = Array.from(controls.querySelectorAll('button'));
let selection = rooms.findIndex((room) => !room.hidden);

async function show(index, focusRoom) {
  if (index === selection) return;
  selection = index;
  const room = rooms[index];
  const photo = room.querySelector('img');
  photo.loading = 'eager';
  try {
    await photo.decode();
  } catch {
    if (selection === index) caption.textContent = 'Image unavailable. Select a room to retry.';
    selection = -1;
    return;
  }
  if (selection !== index) return;
  rooms.forEach((item, i) => { item.hidden = i !== index; item.classList.remove('entering'); });
  // The room starts dim, warms up as its lights come on, then its objects appear.
  void room.offsetWidth;
  room.classList.add('entering');
  lists.forEach((list) => { list.hidden = list.dataset.for !== room.id; });
  buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
  placeTabLine();
  caption.textContent = room.dataset.caption;
  if (focusRoom) buttons[index].focus();
}

rooms.forEach((room) => room.addEventListener('animationend', (event) => {
  if (event.target === room) room.classList.remove('entering');
}));
buttons.forEach((button, index) => button.addEventListener('click', () => show(index)));
document.querySelectorAll('#homes [data-go]').forEach((door) => {
  door.addEventListener('click', () => show(rooms.findIndex((room) => room.id === door.dataset.go), true));
});
document.querySelectorAll('#homes button.spot').forEach((door) => { door.hidden = false; });
const stage = document.querySelector('#homes .room-stage');
const lights = stage.querySelector('.light-switch');
lights.addEventListener('click', () => {
  const evening = lights.getAttribute('aria-pressed') !== 'true';
  lights.setAttribute('aria-pressed', String(evening));
  stage.classList.toggle('evening', evening);
});
lights.hidden = false;
controls.hidden = false;

// The underline under the room tabs slides to the room you are in.
const tabLine = controls.querySelector('.tab-line');
function placeTabLine() {
  const current = buttons.find((item) => item.getAttribute('aria-pressed') === 'true');
  if (!current) return;
  tabLine.style.setProperty('--l', current.offsetLeft + 'px');
  tabLine.style.setProperty('--w', current.offsetWidth + 'px');
}
placeTabLine();
new ResizeObserver(placeTabLine).observe(controls);
