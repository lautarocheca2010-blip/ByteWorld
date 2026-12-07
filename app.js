
const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");

const TILE = 32;
const COLS = 24;
const ROWS = 16;

const colors = {
  water: "#287cb9",
  grass: "#63a84d",
  sand: "#d9bf76",
  forest: "#286b43",
  mountain: "#929ba5",
  erase: "#287cb9"
};

let map = Array.from(
  { length: ROWS },
  () => Array(COLS).fill("water")
);

let selected = "water";
let showGrid = true;
let painting = false;

function drawMap() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const terrain = map[y][x];

      ctx.fillStyle = colors[terrain];
      ctx.fillRect(x * TILE, y * TILE, TILE, TILE);

      // Simple pixel-art details
      if (terrain === "grass") {
        ctx.fillStyle = "#80c86a";
        ctx.fillRect(x * TILE + 8, y * TILE + 9, 5, 5);
      }

      if (terrain === "forest") {
        ctx.fillStyle = "#174b32";
        ctx.fillRect(x * TILE + 10, y * TILE + 8, 12, 16);
      }

      if (terrain === "mountain") {
        ctx.fillStyle = "#d8e0e7";
        ctx.fillRect(x * TILE + 12, y * TILE + 5, 8, 8);
      }

      if (showGrid) {
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        ctx.strokeRect(x * TILE, y * TILE, TILE, TILE);
      }
    }
  }
}

function paint(event) {
  const rect = canvas.getBoundingClientRect();

  const x = Math.floor(
    (event.clientX - rect.left) / rect.width * COLS
  );

  const y = Math.floor(
    (event.clientY - rect.top) / rect.height * ROWS
  );

  if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return;

  map[y][x] = selected === "erase" ? "water" : selected;
  drawMap();
}

// Terrain selection
document.querySelectorAll(".tool").forEach(button => {
  button.addEventListener("click", () => {
    selected = button.dataset.terrain;

    document.querySelectorAll(".tool").forEach(b => {
      b.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// Painting
canvas.addEventListener("pointerdown", event => {
  painting = true;
  canvas.setPointerCapture(event.pointerId);
  paint(event);
});

canvas.addEventListener("pointermove", event => {
  if (painting) paint(event);
});

canvas.addEventListener("pointerup", () => {
  painting = false;
});

canvas.addEventListener("pointercancel", () => {
  painting = false;
});

// Clear map
document.getElementById("clear").addEventListener("click", () => {
  map = Array.from(
    { length: ROWS },
    () => Array(COLS).fill("water")
  );
  drawMap();
});

// Grid visibility
document.getElementById("grid").addEventListener("click", () => {
  showGrid = !showGrid;
  drawMap();
});

// Export project
document.getElementById("export").addEventListener("click", () => {
  const project = {
    name: "Untitled World",
    version: "0.1",
    width: COLS,
    height: ROWS,
    tiles: map
  };

  const blob = new Blob(
    [JSON.stringify(project, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "byteworld-project.json";
  link.click();

  URL.revokeObjectURL(url);
});

// Import project
document.getElementById("import").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const project = JSON.parse(reader.result);

      if (
        project.width !== COLS ||
        project.height !== ROWS ||
        !Array.isArray(project.tiles) ||
        project.tiles.length !== ROWS ||
        !project.tiles.every(row =>
          Array.isArray(row) &&
          row.length === COLS &&
          row.every(tile => Object.hasOwn(colors, tile))
        )
      ) {
        throw new Error("Invalid map format");
      }

      map = project.tiles;
      drawMap();
    } catch {
      alert("Invalid ByteWorld project file.");
    }

    event.target.value = "";
  };

  reader.readAsText(file);
});

drawMap();
