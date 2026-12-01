const views = [
  {
    src: 'assets/730-exterior-concept.jpg',
    alt: 'Lincoln House concept at dusk, with pale siding, a wide front window and a recessed porch',
    caption: 'Proposed exterior · 730 Lincoln Street South'
  },
  {
    src: 'assets/kitchen.jpg',
    alt: 'Proposed kitchen with wood cabinetry, pale counters and olive tile',
    caption: 'Proposed kitchen interior'
  }
];

const photo = document.querySelector('#residence-photo');
const caption = document.querySelector('#view-caption');
const controls = document.querySelector('#home-views');
const buttons = Array.from(controls.querySelectorAll('button'));
let selection = 0;

buttons.forEach((button, index) => {
  button.addEventListener('click', async () => {
    selection = index;
    const view = views[index];
    const image = new Image();
    image.src = view.src;
    try {
      await image.decode();
    } catch {
      if (selection === index) caption.textContent = 'Image unavailable. Select a view to retry.';
      return;
    }
    if (selection !== index) return;
    photo.src = view.src;
    photo.alt = view.alt;
    caption.textContent = view.caption;
    buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
  });
});
controls.hidden = false;
