// Fills a level list with tiles. describe(index) returns { unlocked, done, label, parts }.
function fillLevelGrid(list, count, describe, onSelect) {
  let currentTile = null;
  list.replaceChildren();

  for (let index = 0; index < count; index++) {
    const level = describe(index);
    const item = document.createElement('li');
    const tile = document.createElement('button');
    const current = level.unlocked && !level.done && !currentTile;

    tile.type = 'button';
    tile.className = 'level-tile';
    tile.classList.toggle('done', level.done);
    tile.classList.toggle('current', current);
    tile.disabled = !level.unlocked;
    tile.setAttribute('aria-label', level.label);
    tile.append(...level.parts);
    tile.addEventListener('click', onSelect.bind(null, index));
    item.append(tile);
    list.append(item);
    if (current) {
      currentTile = tile;
    }
  }
  return currentTile;
}

function createLevelPart(className, text) {
  const part = document.createElement('span');
  part.className = className;
  part.textContent = text;
  return part;
}
