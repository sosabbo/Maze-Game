function rand(max) {
  return Math.floor(Math.random() * max);
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function displayVictoryMess(moves) {
  document.getElementById("moves").innerHTML = "Você andou " + moves + " passos.";
  toggleVisablity("Message-Container");
}

function toggleVisablity(id) {
  var el = document.getElementById(id);
  el.style.visibility = el.style.visibility === "visible" ? "hidden" : "visible";
}

function Maze(Width, Height) {
  var mazeMap;
  var width = Width;
  var height = Height;
  var startCoord, endCoord;
  var dirs = ["n", "s", "e", "w"];
  var modDir = {
    n: { y: -1, x: 0, o: "s" },
    s: { y: 1, x: 0, o: "n" },
    e: { y: 0, x: 1, o: "w" },
    w: { y: 0, x: -1, o: "e" }
  };

  this.map = () => mazeMap;
  this.startCoord = () => startCoord;
  this.endCoord = () => endCoord;

  function genMap() {
    mazeMap = new Array(height);
    for (let y = 0; y < height; y++) {
      mazeMap[y] = new Array(width);
      for (let x = 0; x < width; ++x) {
        mazeMap[y][x] = { n: false, s: false, e: false, w: false, visited: false, priorPos: null };
      }
    }
  }

  function defineMaze() {
    var isComp = false;
    var cellsVisited = 1;
    var numLoops = 0;
    var maxLoops = 0;
    var pos = { x: 0, y: 0 };
    var numCells = width * height;

    while (!isComp) {
      var move = false;
      mazeMap[pos.x][pos.y].visited = true;

      if (numLoops >= maxLoops) {
        shuffle(dirs);
        maxLoops = Math.round(rand(height / 8));
        numLoops = 0;
      }
      numLoops++;

      for (let i = 0; i < dirs.length; i++) {
        var dir = dirs[i];
        var nx = pos.x + modDir[dir].x;
        var ny = pos.y + modDir[dir].y;

        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !mazeMap[nx][ny].visited) {
          mazeMap[pos.x][pos.y][dir] = true;
          mazeMap[nx][ny][modDir[dir].o] = true;
          mazeMap[nx][ny].priorPos = pos;
          pos = { x: nx, y: ny };
          cellsVisited++;
          move = true;
          break;
        }
      }

      if (!move) pos = mazeMap[pos.x][pos.y].priorPos;
      if (numCells === cellsVisited) isComp = true;
    }
  }

  function defineStartEnd() {
    switch (rand(4)) {
      case 0:
        startCoord = { x: 0, y: 0 };
        endCoord = { x: height - 1, y: width - 1 };
        break;
      case 1:
        startCoord = { x: 0, y: width - 1 };
        endCoord = { x: height - 1, y: 0 };
        break;
      case 2:
        startCoord = { x: height - 1, y: 0 };
        endCoord = { x: 0, y: width - 1 };
        break;
      case 3:
        startCoord = { x: height - 1, y: width - 1 };
        endCoord = { x: 0, y: 0 };
        break;
    }
  }

  genMap();
  defineStartEnd();
  defineMaze();
}

function DrawMaze(Maze, ctx, cellsize, endSprite = null) {
  var map = Maze.map();
  var cellSize = cellsize;
  ctx.lineWidth = cellSize / 40;
  ctx.strokeStyle = "#fff4db";

  function drawCell(xCord, yCord, cell) {
    var x = xCord * cellSize;
    var y = yCord * cellSize;

    if (!cell.n) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + cellSize, y); ctx.stroke(); }
    if (!cell.s) { ctx.beginPath(); ctx.moveTo(x, y + cellSize); ctx.lineTo(x + cellSize, y + cellSize); ctx.stroke(); }
    if (!cell.e) { ctx.beginPath(); ctx.moveTo(x + cellSize, y); ctx.lineTo(x + cellSize, y + cellSize); ctx.stroke(); }
    if (!cell.w) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + cellSize); ctx.stroke(); }
  }

  function drawMap() {
    for (let x = 0; x < map.length; x++) {
      for (let y = 0; y < map[x].length; y++) {
        drawCell(x, y, map[x][y]);
      }
    }
  }

  function drawEndSprite() {
    var offsetLeft = cellSize / 50;
    var offsetRight = cellSize / 25;
    var coord = Maze.endCoord();
    ctx.drawImage(
      endSprite,
      2, 2, endSprite.width, endSprite.height,
      coord.x * cellSize + offsetLeft,
      coord.y * cellSize + offsetLeft,
      cellSize - offsetRight,
      cellSize - offsetRight
    );
  }

  ctx.clearRect(0, 0, cellSize * map.length, cellSize * map.length);
  drawMap();
  if (endSprite && endSprite.complete && endSprite.naturalWidth > 0) drawEndSprite();
}

function Player(maze, c, _cellsize, onComplete, sprite = null) {
  var ctx = c.getContext("2d");
  var moves = 0;
  var angle = 0;
  var player = this;
  var map = maze.map();
  var cellCoords = { x: maze.startCoord().x, y: maze.startCoord().y };
  var cellSize = _cellsize;
  var halfCellSize = cellSize / 2;

  function drawSprite(coord) {
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      var offsetLeft = cellSize / 50;
      var offsetRight = cellSize / 25;
      var drawSize = cellSize - offsetRight;
      var centerX = coord.x * cellSize + offsetLeft + drawSize / 2;
      var centerY = coord.y * cellSize + offsetLeft + drawSize / 2;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);
      ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.fillStyle = "yellow";
      ctx.arc((coord.x + 1) * cellSize - halfCellSize, (coord.y + 1) * cellSize - halfCellSize, halfCellSize - 2, 0, 2 * Math.PI);
      ctx.fill();
    }

    if (coord.x === maze.endCoord().x && coord.y === maze.endCoord().y) {
      onComplete(moves);
      player.unbindKeyDown();
    }
  }

  function removeSprite(coord) {
    var offsetLeft = cellSize / 50;
    var offsetRight = cellSize / 25;
    ctx.clearRect(coord.x * cellSize + offsetLeft, coord.y * cellSize + offsetLeft, cellSize - offsetRight, cellSize - offsetRight);
  }

  function check(e) {
    var cell = map[cellCoords.x][cellCoords.y];
    moves++;
    switch (e.keyCode) {
      case 65: case 37:
        if (cell.w) { removeSprite(cellCoords); angle = -Math.PI / 2; cellCoords.x--; drawSprite(cellCoords); }
        break;
      case 87: case 38:
        if (cell.n) { removeSprite(cellCoords); angle = 0; cellCoords.y--; drawSprite(cellCoords); }
        break;
      case 68: case 39:
        if (cell.e) { removeSprite(cellCoords); angle = Math.PI / 2; cellCoords.x++; drawSprite(cellCoords); }
        break;
      case 83: case 40:
        if (cell.s) { removeSprite(cellCoords); angle = Math.PI; cellCoords.y++; drawSprite(cellCoords); }
        break;
    }
  }

  this.bindKeyDown = function () {
    window.addEventListener("keydown", check, false);
    if (window.$ && $("#view").swipe) {
      $("#view").swipe({
        swipe: function (event, direction) {
          if (direction === "up") check({ keyCode: 38 });
          if (direction === "down") check({ keyCode: 40 });
          if (direction === "left") check({ keyCode: 37 });
          if (direction === "right") check({ keyCode: 39 });
        },
        threshold: 0
      });
    }
  };

  this.unbindKeyDown = function () {
    window.removeEventListener("keydown", check, false);
    if (window.$ && $("#view").swipe) $("#view").swipe("destroy");
  };

  drawSprite(cellCoords);
  this.bindKeyDown();
}

var mazeCanvas, ctx, sprite, finishSprite, maze, draw, player, cellSize, difficulty;
var imagensCarregadas = 0;

window.addEventListener("load", function () {
  mazeCanvas = document.getElementById("mazeCanvas");
  if (mazeCanvas) ctx = mazeCanvas.getContext("2d");

  sprite = new Image();
  sprite.src = "./key.png?" + Date.now();
  sprite.onload = () => imagensCarregadas++;

  finishSprite = new Image();
  finishSprite.src = "./home.png?" + Date.now();
  finishSprite.onload = () => imagensCarregadas++;
});

function abrirEE() {
  if (!mazeCanvas) {
    mazeCanvas = document.getElementById("mazeCanvas");
    ctx = mazeCanvas.getContext("2d");
  }
  document.getElementById("overlayEE").style.display = "block";
  document.getElementById("ee").style.display = "flex";
  ctx.canvas.width = 600;
  ctx.canvas.height = 600;
  imagensCarregadas >= 2 ? makeMaze() : setTimeout(makeMaze, 300);
}

function fecharEE() {
  document.getElementById("overlayEE").style.display = "none";
  document.getElementById("ee").style.display = "none";
  document.getElementById("Message-Container").style.visibility = "hidden";
  if (player) player.unbindKeyDown();
}

function makeMaze() {
  if (player) {
    player.unbindKeyDown();
    player = null;
  }
  difficulty = parseInt(document.getElementById("diffSelect").value);
  cellSize = mazeCanvas.width / difficulty;
  maze = new Maze(difficulty, difficulty);
  draw = new DrawMaze(maze, ctx, cellSize, finishSprite);
  player = new Player(maze, mazeCanvas, cellSize, displayVictoryMess, sprite);
  document.getElementById("mazeContainer").style.opacity = "1";
}