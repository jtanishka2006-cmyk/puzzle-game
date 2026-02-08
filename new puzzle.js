
// --- Configuration & Elements ---
const CONTAINER = document.getElementById("puzzle-container");
const HINT_BOX = document.getElementById("hint");
const MESSAGE_BOX = document.getElementById("message-box");
const MESSAGE_TEXT = document.getElementById("message-text");

// Menu elements from the HTML
const TOPIC_SELECT = document.getElementById("topicSelect");
const LEVEL_SELECT = document.getElementById("levelSelect");
const NEXT_PUZZLE_BTN = document.getElementById("nextPuzzleBtn");
const HINT_BTN = document.getElementById("hintBtn");

const CONTAINER_SIZE = 600; // Fixed size of the puzzle board in pixels
const SNAP_TOLERANCE = 20; // Max pixels difference for a piece to be considered 'snapped'

let SIZE = 5; // Current grid size (will update based on LEVEL_SELECT)
let PIECE_SIZE = CONTAINER_SIZE / SIZE;
let pieces = [];
let currentPoster = null;
let lastPoster = null;
let selectedPiece = null;
let offsetX = 0;
let offsetY = 0;
let isDragging = false;

// Hint use counter
let hintHeld = false;
let hintUses = 0;
const MAX_HINTS = 3;
let hintTimeout; // to auto-hide after 5 sec

let timer; // holds the interval
let seconds = 0; // counts total seconds

const timerDisplay = document.getElementById("timer-display");
const timerBtn = document.getElementById("timerBtn");
const newPuzzleBtn = document.getElementById("nextPuzzleBtn");

// update the timer display (mm:ss)
function updateTimer() {
  let mins = Math.floor(seconds / 60);
  let secs = seconds % 60;
  timerDisplay.textContent =
    String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

// start timer
function startTimer() {
  clearInterval(timer);
  seconds = 0;
  updateTimer();
  timer = setInterval(() => {
    seconds++;
    updateTimer();
  }, 1000);
}
// stop timer
function stopTimer() {
  clearInterval(timer);
}

// start/stop button
timerBtn.addEventListener("click", () => {
  if (timerBtn.textContent === "Start Timer") {
    startTimer();
    timerBtn.textContent = "Stop Timer";
  } else {
    stopTimer();
    timerBtn.textContent = "Start Timer";
  }
});
// reset timer when new puzzle is clicked
newPuzzleBtn.addEventListener("click", () => {
  startTimer();
  timerBtn.textContent = "Stop Timer";
});

// Image collections organized by topic
const IMAGE_TOPICS = {
  anime: [
    "https://w0.peakpx.com/wallpaper/743/317/HD-wallpaper-attack-on-titan-anime-japan-power.jpg",
    "https://media.printler.com/media/photo/190929.jpg?rmode=crop&width=638&height=900",
    "https://static-01.daraz.lk/p/663d63f30aaa7362f93c23fe47bc47d7.jpg",
    "https://i.ebayimg.com/images/g/qXsAAOSw8DZfjJmM/s-l1200.jpg",
    "https://4kwallpapers.com/images/wallpapers/dandadan-vertical-720x1280-20272.jpg",
    "https://wallpapers.com/images/hd/one-piece-art-iphone-6cakwu3a3exyh3p3.jpg",
    "https://resizing.flixster.com/b_iMzsB6inR_e8s0Wl1_JI1OSi4=/ems.cHJkLWVtcy1hc3NldHMvdHZzZWFzb24vMDBmODc2YTEtY2Y5Ny00NWJkLTliMTEtMTY3NjE5MWIyM2ZlLnBuZw==",
    "https://ih1.redbubble.net/image.1974993208.5897/flat,750x,075,f-pad,750x1000,f8f8f8.jpg",
    "https://static.posters.cz/image/1300/129070.jpg",
    "https://imaginus.ca/cdn/shop/products/81rbkEDoygL._AC_SL1200_aa98ac71-c364-434f-be49-d17224fff61c.jpg?v=1621968895",
    "https://ae01.alicdn.com/kf/Sfba250d7e41c462c83092194483da68bM.jpg",
    "https://i.ebayimg.com/images/g/SOEAAOSw0dVf3M8p/s-l1200.jpg",
    "https://i.ebayimg.com/images/g/CEUAAOSwL1xkQkzZ/s-l1200.jpg",
    "https://m.media-amazon.com/images/M/MV5BNTM4MmZiNjEtOGY0MC00MGM0LTkxZjEtODUxMmJmZWEwOWU3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYzU3NDM4ZjgtY2UyMi00YTczLTgyNDEtMjBiMDJlOGUxNjcxXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/I/81ZZ21gSj6L.jpg",
    "https://i.pinimg.com/474x/d6/65/34/d66534254a92227669b11040231bf9e0.jpg",
    "https://m.media-amazon.com/images/I/71INAwm7NZL._AC_SL1500_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNjQ1OTNkZGYtODVlMC00NWI0LWJiYjItMzM4M2U4NjY0ZTYwXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://i.pinimg.com/474x/79/36/da/7936dae2f934776f2e8e8f580be98317.jpg",
    "https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcQ4UMrpSPBtLHj9cuqthHrcwpzZiw5Q6eitJ8OpIrnyf1DsBM_1",
    "https://m.media-amazon.com/images/I/71it83f7ciL.jpg",
    "https://m.media-amazon.com/images/I/71Ckqzrae+L._UF894,1000_QL80_.jpg",
    "https://i.pinimg.com/736x/1a/53/f6/1a53f67046adc9eadc74b653904e3b1f.jpg",
    "https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcRdbJVrYUF3ZK6glaWvJXGv_Htqy9fTNwq4DGifjvwbV0oKwzKw",
    "https://image.tmdb.org/t/p/original/wOBKK4a2oCDpibKVtbxnRzQvio7.jpg",
    "https://static.posters.cz/image/750/46586.jpg",
    "https://wallpapers.com/images/thumbnail/my-hero-academia-anime-s969dmo99zcb62a2.webp",
    "https://m.media-amazon.com/images/M/MV5BNTEwMDhjY2UtZjczZC00ZjlkLWExMzEtMTE5NTQ4MTM5YzA4XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTUwMjM2ZTctMjI5Yi00MjIwLWJlYzAtNjk5MDQ0NTlmZWJjXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BY2MzZGVhZTgtNWZlYi00NGI5LTk5N2QtYTkzMzNkMWM0NjBhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://www.arthipo.com/image/cache/catalog/poster/anime/700-1341/anime1257-vinland-saga-anime-manga-poster-733x1100.webp",
    "https://a.storyblok.com/f/178900/750x1060/21be9c9b68/kaiju_no_8_exhibition_key_visual.jpg/m/filters:quality(95)format(webp)",
    "https://a.storyblok.com/f/178900/1064x1501/1a33be7d15/zom-100-bucket-list-of-the-dead-key-visual.png/m/filters:quality(95)format(webp)",
    "https://m.media-amazon.com/images/I/61xUTef7aWL._UF894,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMDFmMWJlMWYtMDFkNi00OWViLTkzOGEtNDI0YWNmM2M5MzI5XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BZWZlMTFjNDgtYTdkOC00MmYxLTk0YmEtZGQ4NmE5MTM3OTg0XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNTMzN2VjNmQtZTVjZi00M2MyLWJlOTYtYjMxODA0ZjhmYjliXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/I/71d3YSqAIUL._UF894,1000_QL80_.jpg",
    "https://pbs.twimg.com/media/FsDLs4zWIAEgmvw?format=jpg&name=4096x4096",
    "https://m.media-amazon.com/images/M/MV5BYTliMTU1OTEtOTE0Yi00YmUxLWFiN2YtYzBlNzdkNjg2MmY3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYWFmMWE4YTMtMWViNS00NzI5LTljZGUtMGM1YTFkNmMzZjE3XkEyXkFqcGc@._V1_.jpg",
    "https://image.tmdb.org/t/p/original/93aBMw8mTJI8ueaXTEirtBY2Rd1.jpg",
    "https://m.media-amazon.com/images/M/MV5BZWJlNTgzODQtNTM1My00MTAxLWE2ZDItMzQ2ODMwZTYzMjNmXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzZhYzAzODUtMzYxMi00OWE1LWI4ZTQtYzU4ZjgxZjcxODA3XkEyXkFqcGc@._V1_.jpg",
    "https://static.posters.cz/image/1300/152417.jpg",
    "https://m.media-amazon.com/images/M/MV5BZDU5ZmEzODYtMDU2OS00NTZiLTk4MWYtYWUyZWUzNGU2ODdjXkEyXkFqcGc@._V1_.jpg",
    "https://resizing.flixster.com/Lk9HTNAC_751XKKsRETcJaoA6gI=/ems.cHJkLWVtcy1hc3NldHMvdHZzZWFzb24vNzZhNjM0ZjUtOTA2Yi00ZWVjLTg4NWEtOWMwYmNjYmIzYmEzLmpwZw==",
    "https://upload.wikimedia.org/wikipedia/pt/thumb/e/eb/Darling_in_the_Franxx_Poster.jpg/250px-Darling_in_the_Franxx_Poster.jpg",
    "https://ih1.redbubble.net/image.2511743488.4372/flat,750x,075,f-pad,750x1000,f8f8f8.jpg",
    "https://m.media-amazon.com/images/I/81Z-WeVM-sS._UF1000,1000_QL80_.jpg",
    "https://i.ebayimg.com/images/g/PYUAAOSwl-FmrUjL/s-l1200.jpg",
    "https://i.pinimg.com/736x/b5/c8/17/b5c817f77fac5fdea158d190da7fbbc1.jpg",
    "https://m.media-amazon.com/images/M/MV5BOTNlMzI3NDMtM2M2Yi00YjBjLTk0ZmItMjBlMjRlYWYzZjA3XkEyXkFqcGc@._V1_.jpg",
    "https://static.posters.cz/image/1300/144682.jpg",
    "https://image.tmdb.org/t/p/original/1V9I7SvZbYoMbSvdtnlkkq9SB1k.jpg",
    "https://m.media-amazon.com/images/I/814SvIj5wtL.jpg",
    "https://m.media-amazon.com/images/M/MV5BM2E1MzMyMzQtY2I2Mi00YWRiLWE2MzUtNzZiZDY5YTNlOTVlXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYzU2MWQ5NGQtYmNlMC00ZjJkLWJmODItZDM5MDM3YmUyMWJkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/I/818DUzqnwES.jpg",
    "https://i.ebayimg.com/images/g/c80AAOSwlVpgX~CL/s-l1200.jpg",
    "https://image.tmdb.org/t/p/original/h52CxZZEjoEZJCkCNZ3GXiZJh0k.jpg",
    "https://ph-test-11.slatic.net/p/cc184ae1e1a84d5e3bf36ea6a0a5ce19.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzAwNTg5MzYtMTJmZS00ZGRkLWI5ZTItZmQ0ZWM3MTM4M2E5XkEyXkFqcGc@._V1_.jpg",
    "https://static.posters.cz/image/750/272856.jpg",
  ],
  movies: [
    "https://media.posterstore.com/site_images/68631ac97d2ae084e18280b6_818168986_WB0001-5.jpg?auto=compress%2Cformat&fit=max&w=3840",
    "https://m.media-amazon.com/images/M/MV5BNTlkYjBlZTctZjg2YS00NDMzLTlkMTMtNWExMGYyOTliMmEzXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYjBkMTRkMmUtNGQ5Ni00YjkwLThhMmMtZjI1M2U2NzRhNjkwXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://whatsondisneyplus.b-cdn.net/wp-content/uploads/2023/08/F2ftOnybEAAyfMI1.jpeg",
    "https://m.media-amazon.com/images/M/MV5BZWU4NDY0ODktOGI3OC00NWE1LWIwYmQtNmJiZWU3NmZlMDhkXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzJiN2UyZjgtMjQ3MS00MDhhLTg5ZDItZmVjMTU3MTcwNzE4XkEyXkFqcGc@._V1_.jpg",
    "https://www.movieposters.com/cdn/shop/products/avatar-the-way-of-water_sncuhzap_1024x1024.jpg?v=1669382994",
    "https://creativereview.imgix.net/uploads/2023/12/Oppenheimer.jpg?auto=compress,format&crop=faces,entropy,edges&fit=crop&q=60&w=1263&h=2000",
    "https://m.media-amazon.com/images/I/61yzzySjniL.jpg",
    "https://static.posters.cz/image/1300/122815.jpg",
    "https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcQC-Ro7UnGn8YEbX8T70M6MeI2AKfG4aGRsoxGhWZhmuz8yYnW76Mg-HFoCpl8lYYxjciaMWA",
    "https://m.media-amazon.com/images/M/MV5BMmFiZGZjMmEtMTA0Ni00MzA2LTljMTYtZGI2MGJmZWYzZTQ2XkEyXkFqcGc@._V1_.jpg",
    "https://static.posters.cz/image/1300/127943.jpg",
    "https://m.media-amazon.com/images/I/71Mse+9ztzL.jpg",
    "https://m.media-amazon.com/images/I/61JsgWTdCjL._UF894,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/I/714Mwnmg2mL._UF1000,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNTBiYWJlMjQtOTIyMy00NTY4LWFhOWItOWZhNzc3NGMyMjc2XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BZjJmNDc3NTMtZjU4Yy00N2FkLTljYWEtMGZlOTA4ODcwNTc3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMmU5NGJlMzAtMGNmOC00YjJjLTgyMzUtNjAyYmE4Njg5YWMyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://static.posters.cz/image/750/23758.jpg",
    "https://m.media-amazon.com/images/M/MV5BZDE4M2ZiYzEtODJiZC00NmI1LWFlNTgtOGJlNTY3NmExYWNjXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://render.fineartamerica.com/images/rendered/default/poster/6/8/break/images/artworkimages/medium/3/john-wick-2-bo-kev.jpg",
    "https://m.media-amazon.com/images/M/MV5BZTYwYjJhNzYtY2ZiZS00ZmYxLWJkZjctYjRlNGIxYjI3ZTU0XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNzBhNzlkM2UtZTQyOC00NjUyLTkzMmMtNDQ1YTM5N2NmMGE5XkEyXkFqcGc@._V1_.jpg",
    "https://i.ebayimg.com/00/s/MTYwMFgxMDM1/z/sM8AAOSw3fZaOwmI/$_57.JPG?set_id=8800005007",
    "https://m.media-amazon.com/images/M/MV5BY2VhODM5OTUtZDJhMi00MTc5LThjNjYtZWY1M2NlNWU0N2NjXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNGEwYjgwOGQtYjg5ZS00Njc1LTk2ZGEtM2QwZWQ2NjdhZTE5XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/I/A1aDFIcoowL._UF1000,1000_QL80_.jpg",
    "https://static.posters.cz/image/1300/104636.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTc0NTUwMTU5OV5BMl5BanBnXkFtZTcwNjAwNzQzMw@@._V1_.jpg",
    "https://static.wikia.nocookie.net/sonypicturesanimation/images/f/f8/Spider-Man_Across_the_Spider-Verse_poster_4.png/revision/latest?cb=20230501171710",
    "https://play-lh.googleusercontent.com/jdBcyBtUCopB8808pfTJYerlbBiquBaKlljCLtj2iyEREIs5AJFkdNvmXTaSnrz8Y_7d",
    "https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcQo30od32lIWQa6zwGGRoYSCd4k80Qbmk8GK_JuvOARWapL5DaYxSIVH9D8qJCrdBxZvqx54A",
    "https://m.media-amazon.com/images/M/MV5BMWI1OGM4YjQtNmIxNi00YmE2LWJkNTAtY2Q0YjU4NTI5NWQyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYmUyNzY2YWYtNWQ0My00ODMwLTkwOTQtOTA0ZjM0MjRmYjJiXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYWNlNjU3ZTItYTY3Mi00YTU1LTk4NjQtYjQ3MjFiNjcyODliXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMWY0NWE0ZjUtNjRlOS00ZDViLTgxNTQtMGMwN2FhNDY1YTg2XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BN2FkMTRkNTUtYTI0NC00ZjI4LWI5MzUtMDFmOGY0NmU2OGY1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMWYzZTM5ZGQtOGE5My00NmM2LWFlMDEtMGNjYjdmOWM1MzA1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMDMyNDViNTMtMmQwYy00ZWUzLThjODYtZWNiOTMzMWFjMzg1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTExMzU0ODcxNDheQTJeQWpwZ15BbWU4MDE1OTI4MzAy._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BZDU5ZTRkYmItZjg0Mi00ZTQwLThjMWItNWM3MTMxMzVjZmVjXkEyXkFqcGc@._V1_.jpg",
    "https://filmartgallery.com/cdn/shop/files/Up-Vintage-Movie-Poster-Original_37eb3b83.jpg?v=1741759860",
    "https://image.tmdb.org/t/p/original/5RA20DQFPMT3Nha9NeZdvhkSyib.jpg",
    "https://www.komar.de/media/catalog/product/cache/5/image/9df78eab33525d08d6e5fb8d27136e95/import/api-v1.1-file-public-files-pim-assets-97-ad-84-62-6284ad972eff292d45ce1a2e-images-d6-63-ba-65-65ba63d65b4bee91324cbdfd-vd-046-p.jpg",
    "https://i.ebayimg.com/images/g/qQsAAOSw--1bOR8h/s-l1200.jpg",
    "https://paintingbynumberskits.com/wp-content/uploads/2022/11/Stuart-little-Poster-paint-by-number.jpg",
    "https://m.media-amazon.com/images/I/61J2Om2s2QL._UF1000,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMDg3NmYzMjUtMzcwZi00NTY2LWI0OWMtZDVjNmVjY2VjNTI1XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTM3NjA1NDMyMV5BMl5BanBnXkFtZTcwMDQzNDMzOQ@@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMWMyNGNlZTktODVkNS00ZmMyLTk0NmUtNWVjOWU1MWMzZGMzXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/I/71yGT0Y8A5L._UF894,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/I/71zEwCM8ShL._UF1000,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYzFmZmE3MTctYmFkMC00YjVkLWEyNTQtMTRiM2JlMWVlZmQ5XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTVjMzNmZGYtOWU5NS00NDYzLThhZTktZGNlODIwYWVhMDRmXkEyXkFqcGc@._V1_.jpg",
    "https://d3dnwnveix5428.cloudfront.net/eyJrZXkiOiJzdG9yZV8wZDlmZTNiYS1jNDgwLTQ3NjgtYjVkZS1lMDhkYjM3ZGJiZTJcL2ltYWdlc1wvTTFWNVJ1aUl4SzN6QTVVMTc0NzA0NjY1Ny5qcGVnIiwiZWRpdHMiOnsicmVzaXplIjp7IndpZHRoIjoyMDQ4LCJoZWlnaHQiOjIwNDgsImZpdCI6Imluc2lkZSJ9fX0=",
    "https://m.media-amazon.com/images/M/MV5BMTg1MTY2MjYzNV5BMl5BanBnXkFtZTgwMTc4NTMwNDI@._V1_.jpg",
    "https://i.ebayimg.com/images/g/8~QAAOSwyQtVoRQC/s-l1200.jpg",
    "https://m.media-amazon.com/images/S/pv-target-images/ffa8d767f4a27e84a44f90b03b968f4183deaa652682344b7ba021868547e53d.jpg",
    "https://i.ebayimg.com/00/s/MTYwMFgxMDY2/z/6egAAOSwpFtjlkkh/$_57.JPG?set_id=8800005007",
    "https://storage.googleapis.com/pod_public/1300/266241.jpg",
    "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p24429_p_v12_bf.jpg",
    "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p190484_p_v10_ac.jpg",
    "https://image.tmdb.org/t/p/original/rXHKSaTOsFo7nPWCAhy9D0BqseS.jpg",
    "https://m.media-amazon.com/images/I/81tTe6+0CCL.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTYxNDA3MDQwNl5BMl5BanBnXkFtZTcwNTU4Mzc1Nw@@._V1_.jpg",
    "https://pics.filmaffinity.com/Coco-245998040-large.jpg",
    "https://i.ebayimg.com/images/g/j5IAAOSwFPZjBlEG/s-l1200.jpg",
    "https://image.tmdb.org/t/p/original/eHuGQ10FUzK1mdOY69wF5pGgEf5.jpg",
    "https://m.media-amazon.com/images/M/MV5BOTgxMDQwMDk0OF5BMl5BanBnXkFtZTgwNjU5OTg2NDE@._V1_.jpg",
  ],
  nature: [
    "https://images.ctfassets.net/hrltx12pl8hq/28ECAQiPJZ78hxatLTa7Ts/2f695d869736ae3b0de3e56ceaca3958/free-nature-images.jpg?fit=fill&w=1200&h=630",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bmlnaHQlMjBsYW5kc2NhcGV8ZW58MHx8MHx8fDA%3D",
    "https://images5.alphacoders.com/708/708957.jpg",
    "https://img.freepik.com/premium-photo/beautiful-colorful-sky-illustration-anime-landscape_845437-3924.jpg",
    "https://images.unsplash.com/photo-1546177823-51a695e3cc56?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8c2ltcGxlJTIwbmF0dXJlfGVufDB8fDB8fHww",
    "https://scx2.b-cdn.net/gfx/news/hires/2019/2-nature.jpg",
    "https://c4.wallpaperflare.com/wallpaper/297/22/531/lake-blue-moonlight-moon-wallpaper-preview.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSw5FoUOejYM00Xixdr_ueV6EUmIaztX45pvF_mWYx33n0PstsAtLFDFrew3Te5xzUAWAg&usqp=CAU",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQG92ktE1Ur_sqX3qjDIoqlzmtTXeBaZs5rxw&s",
    "https://www.pelago.com/img/products/IN-India/khadakwasla-dam-sinhagad-fort-and-panshet-dam-tour-by-car/6aaae47c-0243-49a0-99b5-379c08d4a8a6_khadakwasla-dam-sinhagad-fort-and-panshet-dam-tour-by-car-xlarge.webp",
    "https://www.disneycampus.com/content/dam/dse-ic/blog/the-science-behind-the-magic-pandora--the/Pandora3.jpg",
    "https://m.media-amazon.com/images/I/61i1twNl4+L._UF894,1000_QL80_.jpg",
    "https://media.timeout.com/images/105236955/image.jpg",
    "https://unputdownable.org/wp-content/uploads/hogwarts-school.jpg",
    "https://media.istockphoto.com/id/1478353661/sv/video/animation-clip-of-dreamy-view-with-illuminated-tree-and-flowers-on-a-lake-with-orange-clouds.jpg?s=640x640&k=20&c=YEgwmyLTsaESapBQyYXCQRy71WOUPcT9MoeRc0IR4a8=",
    "https://img.freepik.com/premium-photo/fantasy-world-with-beautiful-nature-environment-landscape_492154-5738.jpg",
    "https://images.unsplash.com/photo-1618805714320-f8825019c1be?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8cHVuZXxlbnwwfHwwfHx8MA%3D%3D",
    "https://cdn.pixabay.com/photo/2018/09/13/19/54/great-wall-3675637_1280.jpg",
    "https://wallpapers.com/images/hd/white-temple-japanese-nature-lr3lcegfxt4q8ibv.jpg",
    "https://img.freepik.com/free-photo/samurai-warrior-night-by-lake_23-2151995180.jpg?semt=ais_incoming&w=740&q=80",
    "https://www.shutterstock.com/shutterstock/videos/3499107859/thumb/1.jpg?ip=x480",
  ],
  animals: [
    "https://hips.hearstapps.com/hmg-prod/images/dog-puppy-on-garden-royalty-free-image-1586966191.jpg?crop=0.752xw:1.00xh;0.175xw,0&resize=1200:*",
    "https://media.4-paws.org/d/2/5/f/d25ff020556e4b5eae747c55576f3b50886c0b90/cut%20cat%20serhio%2002-1813x1811-720x719.jpg",
    "https://academy.allaboutbirds.org/wp-content/uploads/2015/07/Painted_Bunting_male_Birdhsare_Tim_Hopwood.jpg",
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YmlyZHxlbnwwfHwwfHx8MA%3D%3D&fm=jpg&q=60&w=3000",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Peacock_Plumage.jpg/1200px-Peacock_Plumage.jpg",
    "https://i.pinimg.com/564x/30/c6/1b/30c61bc2fdce1ea4f115ec5fea1f44a0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Lion_%28Panthera_leo%29_male_6y.jpg/1707px-Lion_%28Panthera_leo%29_male_6y.jpg",
    "https://ideas.ted.com/wp-content/uploads/sites/3/2020/05/final_animals-homeschooling_credit-alamy.jpg?w=750",
    "https://media.cntraveler.com/photos/53d9bf256dec627b149ce9f7/16:9/w_2560%2Cc_limit/mei-xiang-giant-panda.jpg",
    "https://images.news18.com/webstories/uploads/2025/07/8-2025-07-4cccc5e54f7957d2b2093091b8759587.jpg",
    "https://s7ap1.scene7.com/is/image/destqueensland/teq/consumer/global/images/destinations/sunshine-coast/blog-images/editorial-hero-banner/2018_SC_Koala_Wildlife_Australiazoo.jpg?bfc=on&fit=wrap&fmt=webp&qlt=100&resMode=bisharp&wid=1200",
    "https://www.niabizoo.com/wp-content/uploads/2018/05/ms-animals-habitats-mammals.jpg",
    "https://bhrabbitrescue.org/wp-content/uploads/2015/02/Bunny-Macro-Wallpaper-HD.jpg",
    "https://hips.hearstapps.com/hmg-prod/images/gettyimages-168504892-1568303467.png?crop=1.00xw:0.606xh;0,0.0789xh&resize=640:*",
    "https://www.thoughtco.com/thmb/ph4M6NqNshRJnAyLcwrBvYT7w0w=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/getty-brown-bear-56afcf215f9b58b7d01d5195.jpg",
    "https://i.pinimg.com/736x/b9/da/d9/b9dad934e7c917f77df41d88536a8de6.jpg",
    "https://i.pinimg.com/736x/76/36/d5/7636d50d4f2dd1746e58123e66bece79.jpg",
    "https://i.pinimg.com/736x/83/7a/14/837a149dc8e8efd68960eac2fcf0c2e6.jpg",
    "https://www.kalmbachfeeds.com/cdn/shop/articles/two-white-ducks-in-grass_869f448b-964b-4e63-96a9-b3642c2723a6.jpg?v=1748450573",
    "https://www.fisheries.noaa.gov/s3//dam-migration/hawksbill_sea_turtle.jpg",
    "https://c.ndtvimg.com/gws/ms/10-cutest-baby-animals-in-the-world/assets/4.jpeg?1725615465",
    "https://upload.wikimedia.org/wikipedia/commons/6/66/Polar_Bear_-_Alaska_%28cropped%29.jpg",
    "https://www.aces.edu/wp-content/uploads/2018/11/iStock-182344013.jpg",
    "https://lh7-us.googleusercontent.com/f-zhn1fVem_NoW9ELOGQ21EZeHbdNLfKw3tfFblttScX3olF8qtHU-Xmc9JfAqueBmd-8c7DBXjwXJ4sRM8VJ1ZEBqXT7dQ-UztmVkWrDaOIfWSFzkua19JGC443paSjvYud9-tmv4_V-72GRA88TIY",
    "https://d1jyxxz9imt9yb.cloudfront.net/medialib/4659/image/s1300x1300/AdobeStock_331202050_538219_reduced.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/43/07._Camel_Profile%2C_near_Silverton%2C_NSW%2C_07.07.2007.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/6/60/Trimeresurus_sabahi_fucatus%2C_Banded_pit_viper_-_Takua_Pa_District%2C_Phang-nga_Province_%2846710893582%29.jpg",
    "https://www.krugerpark.co.za/images/leopard-kruger-rh-786x500.jpg",
    "https://images.twinkl.co.uk/tw1n/image/private/t_630/u/ux/frog-2_ver_1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/15/EasternGraySquirrel_GAm.jpg",
    "https://supertails.com/cdn/shop/articles/360_f_681163919_71bp2aiyziip3l4j5mbphdxtipdtm2zh_e2c1dbbd-e3b0-4c7d-bc09-1ebff39513ef_643x.jpg?v=1747293323",
    "https://www.countryandhome.co.uk/blog-admin/wp-content/uploads/2024/08/shutterstock_2449892345-scaled.jpg",
    "https://images.squarespace-cdn.com/content/v1/5f88cb4677ea8f6614fc65b9/1603227229655-HS90G9MYOYR9Z1K6PFH3/shutterstock_65117431+%281%29+compressed.jpg",
    "https://t1.gstatic.com/licensed-image?q=tbn:ANd9GcQSSfAvuq0V49Jo1_lLrF4hwtovxyR_NTu_ZVDYrS9VB3VCJAhZ4vh7UT_2b31eWHiB",
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Bee_hummingbird_%28Mellisuga_helenae%29_adult_male_in_flight-cropped.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/bc/Alcedo_atthis_-England-8_%28cropped%29.jpg",
    "https://cdn.download.ams.birds.cornell.edu/api/v1/asset/636107892/1200",
  ],
  games: [
    "https://store-images.s-microsoft.com/image/apps.17382.13510798887677013.afcc99fc-bdcc-4b9c-8261-4b2cd93b8845.49beb011-7271-4f15-a78b-422c511871e4",
    "https://cdn1.epicgames.com/offer/cbd5b3d310a54b12bf3fe8c41994174f/EGS_VALORANT_RiotGames_S1_2560x1440-4f0cdb8f0cb0d06ea289ed24b28819b7",
    "https://upload.wikimedia.org/wikipedia/en/a/ab/Burnout_Paradise_Boxart_2.jpg",
    "https://upload.wikimedia.org/wikipedia/en/thumb/7/77/Forza_Horizon_boxart.jpg/250px-Forza_Horizon_boxart.jpg",
    "https://myhotposters.com/cdn/shop/products/mL1837_1024x1024.jpg?v=1748535809",
    "https://m.media-amazon.com/images/M/MV5BYjhmY2YwZWMtNGI4ZS00ZTdiLWI0YjktMTViZTRlMDQ1MTcyXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/I/815L7efIuzL._UF894,1000_QL80_.jpg",
    "https://gaming-cdn.com/images/products/9575/orig/helldivers-2-pc-game-steam-europe-and-us-and-canada-cover.jpg?v=1732563825",
    "https://m.media-amazon.com/images/M/MV5BM2YyMDg4YzctMWFlYy00YWNhLWFkNDQtOTZlZjBkMDU5YTdmXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNTQ4MThmYWYtNDQyYS00YTQ2LTgzMmMtYzJhMzkxOGI1N2JkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMGUwOGVhYTctYWVkMC00MTFkLWFlZTctNDEzYTRmOWNhZWI5XkEyXkFqcGc@._V1_.jpg",
    "https://image.api.playstation.com/vulcan/ap/rnd/202505/1909/12a0444a662450a4f8e0d3140a4d13de7a0b26477384e7ed.png?w=440",
    "https://image.api.playstation.com/cdn/EP0006/CUSA10416_00/7OtAlABbzptPIcDGDueFSbuTT8OSaVZk.png",
    "https://m.media-amazon.com/images/M/MV5BMjJiZjUxYzEtY2IxZC00MGRmLTg5Y2EtMDhmN2IyYTljYjhhXkEyXkFqcGc@._V1_.jpg",
    "https://image.api.playstation.com/vulcan/ap/rnd/202009/2814/2SuRSOLGDyuN7yOnDspiCkLu.png",
    "https://image.api.playstation.com/vulcan/img/rnd/202105/2116/W0rYnUTW5iaxaZTt3aRi8YoY.png",
    "https://m.media-amazon.com/images/M/MV5BNTJlZGFkYzctMzI2YS00MzZkLThhZmYtMWVjMmQxMzE4MDZkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BNmRmN2I5M2EtNDA1Ny00N2ZmLWE3YWYtMjQ1NTFjY2Q4NWM5XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/I/81JkEWTnXQL._UF894,1000_QL80_.jpg",
    "https://media.printler.com/media/photo/144565-4.jpg?rmode=crop&width=638&height=900",
    "https://mir-s3-cdn-cf.behance.net/project_modules/1400/e4c349109185507.5fce615b298ef.png",
    "https://mir-s3-cdn-cf.behance.net/project_modules/hd/82899741029217.57967ec6543e8.png",
    "https://cdn1.epicgames.com/offer/e97659b501af4e3981d5430dad170911/EGS_HogwartsLegacy_AvalancheSoftware_S2_1200x1600-bb9f789b6628ff2aa935f06f5e0f218a",
    "https://storage.googleapis.com/pod_public/750/216712.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzFiM2Y3NmMtNDY3MC00MThhLWFhNmYtZjIzMDNjZmNhMTdhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://i.ebayimg.com/00/s/OTMzWDYxOA==/z/920AAOSwRZ5kVGOT/$_57.JPG?set_id=8800005007",
    "https://image.api.playstation.com/cdn/UP1004/CUSA03041_00/Hpl5MtwQgOVF9vJqlfui6SDB5Jl4oBSq.png",
    "https://store-images.s-microsoft.com/image/apps.53717.65858607118306853.39ed2a08-df0d-4ae1-aee0-c66ffb783a34.80ba72da-abfb-4af6-81f2-a443d12fb870",
    "https://f4.bcbits.com/img/a4264606296_16.jpg",
    "https://sklepzgrami.pl/wp-content/uploads/2024/01/hollow-knight.jpg",
    "https://substackcdn.com/image/fetch/$s_!T0Kt!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F16708870-511f-412e-b0d0-b2aa2b4cf906_3000x2000.jpeg",
    "https://m.media-amazon.com/images/I/81nCKnbL1CL._UF1000,1000_QL80_.jpg",
    "https://static.posters.cz/image/1300/169845.jpg",
    "https://wallpapers.com/images/featured/genshin-impact-wlq3ykrxbaoadjow.jpg",
    "https://m.media-amazon.com/images/I/71FjVhf-SlL._UF894,1000_QL80_.jpg",
    "https://cdn1.epicgames.com/offer/2a535f0e7c754dbe9157bf96adc62d56/EGS_MassEffectLegendaryEdition_BioWare_S2_1200x1600-c8286ed1e08b413e7cbdc190db5a589a",
    "https://wallpapers.com/images/hd/the-art-of-overwatch-for-phone-zxrp5kgfiv2pg4ck.jpg",
    "https://assets-prd.ignimgs.com/2024/08/21/khazan-1724284423188.jpg",
    "https://image.api.playstation.com/vulcan/ap/rnd/202505/0909/4fe4ba971ff50d0348fefefe600dd9d38c83e455ae95de90.jpg",
    "https://image.api.playstation.com/vulcan/ap/rnd/202212/1616/ebKSYAneFeVLHD7SAWP1l5TE.png",
    "https://www.nintendo.com/eu/media/images/assets/nintendo_switch_games/demonslayerkimetsunoyaibathehinokamichronicles2/2x1_DemonSlayerKimetsuNoYaibaTheHinokamiChronicles2_image1600w.jpg",
    "https://gaming-cdn.com/images/products/12866/orig/attack-on-titan-2-final-battle-final-battle-pc-game-steam-cover.jpg?v=1666191237",
    "https://m.media-amazon.com/images/M/MV5BODdjODAyMTAtMDlkYS00ZDE3LWI4MTQtZDc1ZjY1YzQ5MzU2XkEyXkFqcGc@._V1_.jpg",
    "https://image.api.playstation.com/vulcan/img/rnd/202010/2217/LsaRVLF2IU2L1FNtu9d3MKLq.jpg",
    "https://i.ebayimg.com/images/g/rKYAAOSwqY5fhrmq/s-l1200.jpg",
    "https://www.nintendo.com/eu/media/images/10_share_images/games_15/nintendo_7/SI_N64_LegendOfZeldaOcarinaOfTime_image1600w.jpg",
    "https://static.posters.cz/image/1300/242197.jpg",
    "https://files.ekmcdn.com/allwallpapers/images/angry-birds-91-5x61cm-gaming-poster-37928-p.jpg",
    "https://cdn1.epicgames.com/offer/04f58664c247401782ff01d9e245d778/EGS_RajiAnAncientEpic_NoddingHeadsGames_S2_1200x1600-9c96b30cd8ae1076276db790b9f9b0cb",
    "https://cdn1.epicgames.com/offer/076207fa2b5c4803a636af606c3c28b7/SMITE-Hero-1920x1080_jan25_1920x1080-8298c71910dfb6659d18046770ac29a8",
    "https://m.media-amazon.com/images/I/81uB4CWqv4L._AC_UF1000,1000_QL80_.jpg",
  ],
  sports: [
    "https://cdn.wallpapersafari.com/14/44/n7k9ds.jpg",
    "https://img.freepik.com/free-photo/cricket-equipment-digital-art_23-2151761268.jpg?semt=ais_hybrid&w=740&q=80",
    "https://img.freepik.com/free-photo/cricket-equipment-digital-art_23-2151761248.jpg?semt=ais_hybrid&w=740&q=80",
    "https://media.newyorker.com/photos/65badc73c17031f273a94a9c/master/pass/240212_r43718.jpg",
    "https://img.olympics.com/images/image/private/t_s_pog_staticContent_hero_xs_2x/f_auto/primary/b2unl1gppjiic0fld0em",
    "https://images.fineartamerica.com/images/artworkimages/medium/3/novak-djokovic-plays-forehand-at-australian-open-2023-digital-a-samuil-brannan.jpg",
    "https://myindianthings.com/cdn/shop/products/12_48934aba-2857-400d-b205-f3e311a4a0cd_1024x.jpg?v=1672683176",
    "https://usopm.org/wp-content/uploads/2024/01/Tahl-Leibovitz-Olympic-Table-Tennis-.png",
    "https://wallpapers.com/images/hd/hd-badminton-background-pw9el3o31tzb1kua.jpg",
    "https://wallpapers.com/images/featured/baseball-uh1y6il4yvbw6vr7.jpg",
    "https://c4.wallpaperflare.com/wallpaper/874/31/610/rugby-football-rain-stadium-4k-wallpaper-preview.jpg",
    "https://golfnaperville.org/wp-content/uploads/2018/03/mdhio-great-golf-ball-hd-wallpaper-pictures-02.jpg",
    "https://wallpapers.com/images/hd/manny-pacquiao-punch-h689yprkixveatda.jpg",
    "https://images.wallpapersden.com/image/download/f1-2021-hd_bGxtamiUmZqaraWkpJRnamtlrWZpaWU.jpg",
    "https://eu.canvasartrocks.com/cdn/shop/products/Ice_hockey_player_Wall_Mural_Wallpaper_a_1400x.jpg",
    "https://media.istockphoto.com/id/477639493/photo/male-gymnast-performing-routine-on-horizontal-bar.jpg?s=612x612&w=0&k=20&c=b6wB3r0JX0tSzBDuXnwWxmjLMaVwA-7Yo6Dr7aE4fZs=",
    "https://wallpapers.com/images/hd/track-and-field-sports-desktop-5puvc3a4skehe7u8.jpg",
    "https://c4.wallpaperflare.com/wallpaper/579/635/598/michael-phelps-swimmer-olympian-wallpaper-preview.jpg",
    "https://wallpapercat.com/w/full/b/1/7/1142280-3000x2000-desktop-hd-weightlifting-background-image.jpg",
    "https://c4.wallpaperflare.com/wallpaper/226/754/347/the-sky-clouds-macro-goal-wallpaper-preview.jpg",
    "https://wallpapers.com/images/hd/skiing-mountain-peak-en2bz80t2nver0ku.jpg",
    "https://img.olympics.com/images/image/private/t_s_pog_staticContent_hero_xl_2x/f_auto/primary/gs9trjcncjdiqrqbdem5",
    "https://wallpapers.com/images/hd/women-s-kabaddi-tackle-war0opdu9k44t1ef.jpg",
    "https://www.baltana.com/files/wallpapers-9/Fencing-Wallpaper-HD-27783.jpg",
    "https://4kwallpapers.com/images/wallpapers/king-chess-3840x2160-16641.jpg",
    "https://images.unsplash.com/photo-1513028738826-f000cded30a4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8aGFuZGJhbGx8ZW58MHx8MHx8fDA%3D&fm=jpg&q=60&w=3000",
    "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1244",
    "https://images.indianexpress.com/2024/08/NEERAJ-CHOPRA-PARIS-2024-AP.jpg",
    "https://wallpapercave.com/wp/wp9103118.jpg",
    "https://images.ladbible.com/resize?type=webp&quality=70&width=3840&fit=contain&gravity=auto&url=https://images.ladbiblegroup.com/v3/assets/blt949ea8e16e463049/blte802e4d030d48649/66a79c35ddb8772782ed4ec8/GettyImages-2163036165.jpg",
    "https://images.unsplash.com/photo-1507514604110-ba3347c457f6?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8aG9yc2UlMjByYWNpbmd8ZW58MHx8MHx8fDA%3D&fm=jpg&q=60&w=3000",
  ],
  space: [
    "https://cdn.wallpapersafari.com/55/87/7cM6SF.jpg",
    "https://cdn.wallpapersafari.com/38/33/KesqaJ.jpg",
    "https://wallpapers.com/images/hd/4k-space-pictures-zp773pnlw9zp3jq7.jpg",
    "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/e13a7654-6399-42e2-94e2-b3c0a5316bee/deqok7a-31f851c3-5d2f-4a8f-8316-a4e865121f2c.jpg/v1/fill/w_1280,h_720,q_75,strp/beautiful_space_4k_wallpaper_by_greatloveart_deqok7a-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9NzIwIiwicGF0aCI6Ii9mL2UxM2E3NjU0LTYzOTktNDJlMi05NGUyLWIzYzBhNTMxNmJlZS9kZXFvazdhLTMxZjg1MWMzLTVkMmYtNGE4Zi04MzE2LWE0ZTg2NTEyMWYyYy5qcGciLCJ3aWR0aCI6Ijw9MTI4MCJ9XV0sImF1ZCI6WyJ1cm46c2VydmljZTppbWFnZS5vcGVyYXRpb25zIl19.ciU_l6FbiKaRl8PjpxzHSFN9Mt7AehMFgMNWoEGjk0k",
    "https://wallpapers.com/images/featured/space-4k-phone-x797hr5e8lvh8mmw.jpg",
    "https://i.pinimg.com/736x/09/02/df/0902df5505cb5fdaa485d09abc86f92d.jpg",
    "https://wallpaperbat.com/img/23019393-4k-space-wallpaper.jpg",
    "https://applescoop.org/image/wallpapers/mac/deep-space-cosmic-21-04-2025-1745264335-hd-wallpaper.jpg",
    "https://www.morphico.com/_ipx/_/images/fpmorc95773-empty.jpg",
    "https://t3.ftcdn.net/jpg/01/93/13/54/360_F_193135491_La4vpQjhnLojIZB1AERxh4Tu9RL0YdHj.jpg",
    "https://w0.peakpx.com/wallpaper/303/1024/HD-wallpaper-cosmonaut-astronaut-space-suit-space-planets-colorful.jpg",
    "https://www.shutterstock.com/image-photo/hd-image-astronaut-planet-earth-600nw-2439851469.jpg",
    "https://getwallpapers.com/wallpaper/full/2/6/f/242277.jpg",
    "https://images.rawpixel.com/image_800/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA1L3BkMzYtMS1nc2ZjXzIwMTcxMjA4X2FyY2hpdmVfZTAwMjA3Ni1qb2I1ODItMS5qcGc.jpg",
    "https://img.freepik.com/premium-photo/astronaut-outer-space-planet_273003-4330.jpg",
    "https://thumbs.dreamstime.com/b/cosmic-swirl-nebula-space-background-design-362360974.jpg",
    "https://cdn.wallpapersafari.com/51/32/W6ZIeV.jpg",
    "https://i.pinimg.com/1200x/3b/54/78/3b5478f8fc6da241a0ee49518107c7ff.jpg",
    "https://i.pinimg.com/736x/d2/f5/b4/d2f5b46012b0c00d29bbfe0ce6caae11.jpg",
    "https://i.pinimg.com/736x/9a/11/68/9a1168f599ad01da645b35185ad669c0.jpg",
    "https://i.pinimg.com/736x/20/7d/3a/207d3acd22a4d62404df123da4396e5d.jpg",
    "https://i.pinimg.com/736x/5d/26/8d/5d268dfc4c913042cd368ea1c413791e.jpg",
  ],
  "tv-shows": [
    "https://i.ebayimg.com/images/g/lv0AAOSwwXxjzvJ7/s-l400.jpg",
    "https://i.pinimg.com/1200x/50/9a/b0/509ab0ce085d4234a840c11f910be832.jpg",
    "https://media.posterstore.com/site_images/68631cf30b074212f55c844b_472608644_WB0074-8.jpg?auto=compress%2Cformat&fit=max&w=3840",
    "https://images.ctfassets.net/4cd45et68cgf/5hH4mcxHOsxv3P4LLUq8FK/7424a17b008b51632d274c488ee1791e/en_us_sws3_main_ensemble_-_vertical_vertical_27x40_rgb_pre_1.jpg?w=1200",
    "https://m.media-amazon.com/images/M/MV5BMzc2MDdkZDUtZjZlYy00MGMyLWJkNzUtMTMxY2FkZjZjYmEyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/I/81amUUTYFeL._UF894,1000_QL80_.jpg",
    "https://posterspy.com/wp-content/uploads/2024/02/breaking-bad-posterspy.jpg",
    "https://images-cdn.ubuy.com.ph/634fc211b064376c591a6bb3-money-heist-la-casa-de-papel-netflix.jpg",
    "https://i.pinimg.com/736x/32/33/56/32335609051e02ae5adffef2318434f9.jpg",
    "https://i.pinimg.com/736x/bb/d8/46/bbd846edb6ab2b3f252567cb6b257ad6.jpg",
    "https://m.media-amazon.com/images/M/MV5BMTZjNTEwOTgtNDVkZC00NDg1LWExMjUtODliN2NhY2NkOTMwXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BZjBhOGE5YTYtZjdhNy00NDI1LWExMTktZTJkYTBiNGQ2Y2FhXkEyXkFqcGc@._V1_.jpg",
    "https://upload.wikimedia.org/wikipedia/en/7/74/Hierarchy_poster.png",
    "https://m.media-amazon.com/images/M/MV5BMmRjNjZjN2ItN2FkYi00ZDg0LWExN2EtMTU2ODUwNWU1M2NhXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BOGUxMmFjMjYtODQ2ZS00YTNiLWFjNDktNTRhMzgyYjcyOTMyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/I/81UZMwBdOtL._UF894,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/M/MV5BZjRjZjZhNzUtMDQyMC00OWZmLWIzMjQtZDM2OWRhNzgwOGU2XkEyXkFqcGc@._V1_.jpg",
    "https://resizing.flixster.com/n5WzW9IGDJnzPztTFBsxjMPcVtw=/fit-in/352x330/v2/https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p442551_b_h9_aa.jpg",
    "https://m.media-amazon.com/images/M/MV5BM2E1NDhhMjgtZTE5My00ZWQ5LWE1YzEtOTdlOTljODhmNmE4XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYjk3MDUwYjQtY2EyNi00NTZkLWI4ZmUtNjgzYTQ0OGQ2ZTk2XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYzM5ZWMxOGEtZjEyMC00YjQ0LThiYjEtZjVkZGEzN2NlOGEwXkEyXkFqcGc@._V1_.jpg",
    "https://pbs.twimg.com/media/GUmuPfSWUAALIs6?format=jpg&name=large",
    "https://m.media-amazon.com/images/M/MV5BMjM2MTA5NjIwNV5BMl5BanBnXkFtZTgwNjI2OTMxNTM@._V1_FMjpg_UX1000_.jpg",
    "https://wallpapercat.com/w/full/5/d/d/107505-2000x3000-phone-hd-supernatural-background-photo.jpg",
    "https://images.ctfassets.net/4cd45et68cgf/79dQlB6ad0P6x1sISQs1VO/3f5e2dcd3e6cdc8dd6d5fed024d2eeba/EN-US_MyNameS1_Teaser_Solo_Vertical_RGB_PRE.jpg",
    "https://m.media-amazon.com/images/M/MV5BYWM2NTM4MTktNDFiNi00NTI3LThiZTgtZmJiZTQ2NzdhNDE3XkEyXkFqcGc@._V1_.jpg",
    "https://upload.wikimedia.org/wikipedia/en/4/42/Racket_Boys.jpg",
    "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p17114293_b_v13_ab.jpg",
    "https://www.imdb.com/title/tt2805096/mediaviewer/rm1068000001/?ref_=tt_ov_i",
    "https://m.media-amazon.com/images/M/MV5BMDFjZDg5MzItYmQxYS00ZmJkLWIwZGEtMjc0Y2QwYzRlNzg5XkEyXkFqcGc@._V1_.jpg",
    "https://media.posterstore.com/site_images/68631d2392c536b9cc92b068_1743910009_WB0081-8.jpg",
    "https://i.redd.it/hz87ais1ycf71.jpg",
    "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p13630145_b_v13_ad.jpg",
    "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p11293346_b_v10_af.jpg",
    "https://www.tallengestore.com/cdn/shop/products/HowIMetYourMother-ClassicTVShowPoster4_bf4441de-d85d-46d9-9fc8-9da8910c7bb3.jpg?v=1596545662",
    "https://pics.filmaffinity.com/american_housewife-951411854-large.jpg",
    "https://m.media-amazon.com/images/I/814EuTi6SLL._UF894,1000_QL80_.jpg",
    "https://static.posters.cz/image/1300/133052.jpg",
    "https://image.tmdb.org/t/p/original/jBn4LWlgdsf6xIUYhYBwpctBVsj.jpg",
    "https://m.media-amazon.com/images/M/MV5BYjFhMjZlZGEtYWI3MS00YTM4LWE5ZDUtYTUxOWU0NDQ0NThkXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYTY4YTVkY2QtMjRmOS00YzliLWIxOWQtMTdkOTVkN2UzODNmXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://media.posterstore.com/site_images/68631d8725436f8361d76879_1673982786_WB0095-5.jpg?auto=compress%2Cformat&fit=max&w=3840",
    "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p8175225_b_v8_be.jpg",
    "https://image.tmdb.org/t/p/original/rbL3PJpWxgVYfhWYtMS1LH8Pd9z.jpg",
    "https://m.media-amazon.com/images/M/MV5BYjgwZWUzMzUtYTFkNi00MzM0LWFkMWUtMDViMjMxNGIxNDUxXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://static.wikia.nocookie.net/himym/images/4/46/HIMYM_poster.jpg/revision/latest?cb=20220215204714",
    "https://m.media-amazon.com/images/M/MV5BOWJjMGViY2UtNTAzNS00ZGFjLWFkNTMtMDBiMDMyZTM1NTY3XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/I/71dCIpL6RjL.jpg",
    "https://m.media-amazon.com/images/I/810drPvHibL._AC_UF894,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/M/MV5BY2E4ZGIwZWYtMGRiMS00NGI2LTgwYzAtZGY5NGVhNzY3Yjk0XkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BODcyODZlZDMtZGE0Ni00NjBhLWJlYTAtZDdlNWY3MzkwMGVhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://resizing.flixster.com/Zdvk-xZ3cN7uIJGvqPcuAijAb1U=/ems.cHJkLWVtcy1hc3NldHMvdHZzZXJpZXMvOWQyNzdiMGEtZmZhYi00YmZjLTkxZDktNDFlMjFhNjZkZmYwLmpwZw==",
    "https://m.media-amazon.com/images/M/MV5BMmVhMmMxNmYtYTRkOS00NWQzLTk5ZDEtM2JhNjNjYjg0YmYxXkEyXkFqcGc@._V1_.jpg",
  ],
  cars: [
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Aiways_U5_IMG_4448.jpg/1200px-Aiways_U5_IMG_4448.jpg",
    "https://tmna.aemassets.toyota.com/is/image/toyota/toyota/jellies/max/2026/corollahatchback/fx/6277/4y8/36/5.png?fmt=png-alpha&wid=930&hei=328&qlt=90",
    "https://cdn.motor1.com/images/mgl/LRAQQ/s1/2019-ford-mustang-shelby-gt350.webp",
    "https://www.thedrive.com/wp-content/uploads/images-by-url-td/content/archive-images/060616-transformers-bumble-bee-hero.jpg?quality=85",
    "https://hips.hearstapps.com/hmg-prod/images/2024-tesla-model-3-front-three-quarters-659ebaaf005fb.jpg?crop=0.533xw:0.709xh;0.241xw,0.124xh&resize=1200:*",
    "https://www.topgear.com/sites/default/files/2025/07/6-BMW-3-Series-Touring-review-2025-UK.jpg",
    "https://www.evoindia.com/evoindia/2020-04/e851dc2e-ea33-42d2-8c70-d9766b2d5d09/image_MQ6_8_20190711140009.jpeg",
    "https://www.topgear.com/sites/default/files/cars-car/image/2021/03/audiuk0002282120audi20a420saloon.jpg",
    "https://www.ilusso.com/imagetag/2425/main/l/Used-2023-Porsche-911-GT3-1697590059.jpg",
    "https://hips.hearstapps.com/hmg-prod/images/2025-volkswagen-golf-gti-autobahn-586-688d0ac683047.jpg?crop=0.654xw:0.551xh;0.299xw,0.354xh&resize=1200:*",
    "https://www.topgear.com/sites/default/files/2023/04/Large-54529-HyundaiMotorAnnouncesNBrandsEntryIntoChinaWithNewElantraNDesignRevealatAutoShanghai2023.jpg",
    "https://autohub.ma/wp-content/uploads/2024/06/kia-sportage-maroc.webp",
    "https://vehicle-images.dealerinspire.com/8d9d-11001968/1C4PJXDN3SW627835/4eac135cc7e628d6cfcddd3207febe61.jpg",
    "https://di-uploads-pod1.dealerinspire.com/landroverwillowgrove/uploads/2019/03/636522171018469638GK.jpg",
    "https://www.drivencarguide.co.nz/media/100024593/img_4920.jpeg?v=1d84bfef284de80",
    "https://duulvmmnxog8w.cloudfront.net/wp-content/uploads/2022/09/subaru-outback-adventure-touring-storm-grey-metallic.webp",
    "https://i.pinimg.com/736x/37/a9/7e/37a97e9d943146926714dd2ed6f14ac0.jpg",
    "https://images.prismic.io/barnebys/105985ac-c96c-458d-9011-acc988b2f098_1.jpeg?auto=compress,format",
    "https://thehamiltoncollection.com/cdn/shop/articles/ev-22_1.jpg?v=1753828247",
    "https://hips.hearstapps.com/hmg-prod/images/2025-tesla-cybertruck-3-672e75cce7814.jpg?crop=0.608xw:0.515xh;0.0992xw,0.400xh&resize=1200:*",
    "https://www.amalgamcollection.com/cdn/shop/files/Heroimagewideedit_bcc2e298-11a2-46c5-9e78-939df684c607_2000x850_crop_center.jpg?v=1744720257",
  ],
  computer: [
    "https://www.hellotech.com/blog/wp-content/uploads/2020/02/what-is-a-gpu.jpg",
    "https://cdn.pixabay.com/photo/2015/03/21/06/28/motherboard-683247_640.png",
    "https://upload.wikimedia.org/wikipedia/commons/d/db/Swissbit_2GB_PC2-5300U-555.jpg",
    "https://miro.medium.com/v2/resize:fit:1400/1*QTe3LuUA3aWHbFolwgkNHA.jpeg",
    "https://5.imimg.com/data5/CW/JN/EN/SELLER-98175186/smps-500x500-1000x1000.jpg",
    "https://m.media-amazon.com/images/I/81Jm7SYdf3L.jpg",
    "https://m.media-amazon.com/images/I/61TLH3chBFL._AC_UF894,1000_QL80_.jpg",
    "https://m.media-amazon.com/images/I/71+p3Hx03dL._AC_SL1500_.jpg",
    "https://www.proshop.se/Images/915x900/2719937_df0337da1c0f.jpg",
    "https://informationq.com/wp-content/uploads/2016/06/CPU.jpg",
    "https://raygun.com/blog/images/c-sharp-performance/feat.jpg",
    "https://dev.java/assets/images/java-logo-vert-blk.png",
    "https://www.researchgate.net/publication/385907322/figure/fig2/AS:11431281291221821@1731945210103/JavaScript-Source-JavaScript-Icon-nd.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMhazRi4FfrzF7JBGxMIa7QlukExvvVMKuPuqbP2t_p6QbsL0lahoIMTwWqmnH7cfXfU8&usqp=CAU",
    "https://bairesdev.mo.cloudinary.net/blog/2023/05/Picture6-1.jpg?tx=w_1920,q_auto",
    "https://www.oxfordwebstudio.com/user/pages/06.da-li-znate/sta-je-html/sta-je-html.jpg",
    "https://www.oxfordwebstudio.com/user/pages/06.da-li-znate/sta-je-css/sta-je-css.png",
    "https://www.pega.com/sites/default/files/styles/1024/public/media/images/2021-10/pega-logo-vertical-prevcard.png?itok=BiDfIGJH",
    "https://i.pinimg.com/564x/90/bd/34/90bd3417b567a2ede0b888d305f8fb80.jpg",
    "https://www.notebookcheck.net/fileadmin/Notebooks/News/_nc3/chrome_logo_2.jpg",
    "https://platform.theverge.com/wp-content/uploads/sites/2/chorus/uploads/chorus_asset/file/19341372/microsoftedgenewlogo.jpg?quality=90&strip=all&crop=0,0,100,100",
    "https://media.rs-online.com/C1828496-01.jpg",
    "https://mm.digikey.com/Volume0/opasdata/d220001/medias/images/5881/MFG_RH2A-10M-HDMI-CABLE.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/81/Vga-cable.jpg",
    "https://media.rs-online.com/F1828788-01.jpg",
    "https://cdn.britannica.com/77/170477-050-1C747EE3/Laptop-computer.jpg",
    "https://m.media-amazon.com/images/I/51EPhWPDRhL._AC_UF1000,1000_QL80_.jpg",
    "https://4.imimg.com/data4/OE/CP/MY-23695144/compact-disc.jpg",
    "https://cdn.thewirecutter.com/wp-content/media/2024/09/27inchmonitor-2048px-DSF4695.jpg",
  ],
  logos: [
    "https://wallpapers.com/images/featured/mcdonalds-logo-png-v40af6vj6gd0pbez.jpg",
    "https://static.vecteezy.com/system/resources/previews/020/190/670/non_2x/cocacola-logo-cocacola-icon-free-free-vector.jpg",
    "https://www.citypng.com/public/uploads/preview/hd-starbucks-circle-woman-logo-png-701751694778942nj9szlwtvw.png",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/569px-Burger_King_2020.svg.png",
    "https://images.seeklogo.com/logo-png/18/1/pringles-logo-png_seeklogo-181642.png",
    "https://upload.wikimedia.org/wikipedia/sco/thumb/b/bf/KFC_logo.svg/1200px-KFC_logo.svg.png",
    "https://logos-world.net/wp-content/uploads/2020/12/Lays-Logo-2019-present.jpg",
    "https://images.seeklogo.com/logo-png/9/1/nestle-logo-png_seeklogo-98337.png",
    "https://logos-world.net/wp-content/uploads/2020/01/Kit-Kat-Logo.png",
    "https://cdn.shopify.com/s/files/1/0558/6413/1764/files/Oreo_Logo_Design_History_Evolution_0_1024x1024.jpg?v=1693497278",
    "https://media.istockphoto.com/id/458631817/sv/foto/peanut-m-ms-logo.jpg?s=612x612&w=0&k=20&c=G4g0i8_dhNXNlKNX8XMU89lUngvN1X4LsDGcOtUiOCI=",
    "https://upload.wikimedia.org/wikipedia/commons/b/bb/Cadbury_logo_new.jpg",
    "https://www.logodesignlove.com/wp-content/uploads/2012/08/microsoft-logo-02.jpeg",
    "https://substackcdn.com/image/fetch/$s_!G1lk!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F8ed3d547-94ff-48e1-9f20-8c14a7030a02_2000x2000.jpeg",
    "https://media.wired.com/photos/5926ffe47034dc5f91bed4e8/master/pass/google-logo.jpg",
    "https://ist.mit.edu/sites/default/files/styles/news_image_node/public/news_images/AdobeCCLogo-740x555.jpg?itok=YBigoK9M",
    "https://images.ctfassets.net/4cd45et68cgf/Rx83JoRDMkYNlMC9MKzcB/2b14d5a59fc3937afd3f03191e19502d/Netflix-Symbol.png?w=700&h=456",
    "https://i.pinimg.com/736x/06/97/ea/0697ea68f40febbfca6a369691279e60.jpg",
    "https://i.pinimg.com/originals/db/2d/d3/db2dd32a71b836f556fb1e5e2e0f432a.jpg",
    "https://images.seeklogo.com/logo-png/52/1/fedex-logo-png_seeklogo-525554.png",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Nintendo_switch_logo.png/500px-Nintendo_switch_logo.png",
    "https://static0.gamerantimages.com/wordpress/wp-content/uploads/2020/01/00bcfa0319c7e24446f9ddaaeb57f15e.jpg",
    "https://static.beebom.com/wp-content/uploads/2020/07/Xbox-logo-evolution-feat..jpg?w=750&quality=75",
    "https://static.dezeen.com/uploads/2019/04/ikea-logo-new-sq-1.jpg",
    "https://static.vecteezy.com/system/resources/previews/020/336/735/non_2x/tesla-logo-tesla-icon-transparent-png-free-vector.jpg",
    "https://www.shutterstock.com/image-vector/amazon-logo-editorial-icon-isolated-600nw-2333488123.jpg",
    "https://substackcdn.com/image/fetch/$s_!k8Yn!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5362a828-0f5b-4d17-a6c5-d0677dc89baa_1000x1000.jpeg",
    "https://logos-world.net/wp-content/uploads/2020/11/Pepsi-Logo-2023.png",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Mountain_Dew_logo.svg/1024px-Mountain_Dew_logo.svg.png",
    "https://img.freepik.com/premium-vector/round-youtube-logo-isolated-white-background_469489-983.jpg?semt=ais_hybrid&w=740&q=80",
    "https://cdn.freebiesupply.com/logos/thumbs/2x/visual-studio-code-logo.png",
    "https://cdn1.sportngin.com/attachments/document/4256-2406958/puma-logo__1_.png",
    "https://i.pinimg.com/736x/81/49/3f/81493fdb637f75ef96b64f82152d9936.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Steam_icon_logo.svg/500px-Steam_icon_logo.svg.png",
  ],
  history: [
    "https://www.shivajicollege.ac.in/img/chhtraptishivaji.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Sambhaji_Maharaj.JPG/960px-Sambhaji_Maharaj.JPG",
    "https://lifewithakshay.in/wp-content/uploads/2023/03/jijabai.jpg",
    "https://i.pinimg.com/736x/94/67/53/946753fa5b798f9fd704889b015a07c5.jpg",
    "https://cdnb.artstation.com/p/assets/images/images/010/783/247/large/sandip-chougale-baji-prbhu-deshpande.jpg?1526223808",
    "https://i.pinimg.com/736x/1a/66/b1/1a66b1a9ddfa8bf84b63dcfbff6e9c67.jpg",
    "https://i0.wp.com/blog.artsper.com/wp-content/uploads/2019/04/Euge%CC%80ne_Delacroix_-_Le_28_Juillet._La_Liberte%CC%81_guidant_le_peuple.png?fit=644%2C644&ssl=1",
    "https://res.cloudinary.com/aenetworks/image/upload/c_fill,ar_2,w_3840,h_1920,g_auto/dpr_auto/f_auto/q_auto:eco/v1/neolithic-revolution-gettyimages-122220712?_a=BAVAZGID0",
    "https://languageinsight.com/wp-content/uploads/2019/04/papyrus-63004_1920.jpg",
    "https://res.cloudinary.com/aenetworks/image/upload/c_fill,ar_2,w_3840,h_1920,g_auto/dpr_auto/f_auto/q_auto:eco/v1/black-death-gettyimages-515359722?_a=BAVAZGID0",
    "https://today.duke.edu/sites/default/files/legacy-files/styles/story_hero/public/Royal_Irish_Rifles_ration_party_Somme_July_1916.jpg?itok=v6lqtW-B",
    "https://images.squarespace-cdn.com/content/v1/57cf18ae6b8f5ba693497e1a/1492798991188-B9VWQHUM6L30XQANE75B/AP_4408290155.jpg?format=1500w",
    "https://www.historynet.com/wp-content/uploads/2015/02/AlliedIntervention.jpg",
    "https://res.cloudinary.com/aenetworks/image/upload/v1737659929/second_industrial_revolution_gettyimages-51632462-1.jpg",
    "https://th-thumbnailer.cdn-si-edu.com/dg3sDBNMQFty0Gp8iB_otfV90K0=/fit-in/1200x0/filters:focal(724x457:725x458)/https://tf-cmsv2-smithsonianmag-media.s3.amazonaws.com/filer/55/29/55296f47-c098-4e5c-bdaf-cb384533055c/ivymikea1477c25.jpg",
    "https://media.cnn.com/api/v1/images/stellar/prod/190613145430-00-moon-landing.jpg?q=w_3000,c_fill",
    "https://cdn.britannica.com/17/193717-050-030D75E3/Julius-Caesar-statue-Rome-Italy.jpg",
    "https://res.cloudinary.com/jerrick/image/upload/d_642250b563292b35f27461a7.png,f_jpg,fl_progressive,q_auto,w_1024/645ae17855dbf1001d55ebf1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg/961px-Mahatma-Gandhi%2C_studio%2C_1931.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/05/Martin_Luther_King%2C_Jr..jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg/996px-Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg",
    "https://cdn.britannica.com/10/74610-050-19CB330C/Marie-Curie-Paris-laboratory.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/14/Albert_Einstein_1947.jpg",
    "https://cdn.britannica.com/81/191581-050-8C0A8CD3/Alan-Turing.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKKDrgTHx1QlQkvMA1p4eWukJwox_O9qqdLFPaVK_yivOf9X7Jmiol0o9Bcdir-KAdaJy6YKkqlzb0ajysj1b1H5dhSO9cJwhbAph1LQ&s=10",
    "https://upload.wikimedia.org/wikipedia/commons/2/21/William_Shakespeare_by_John_Taylor%2C_edited.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Thomas_Edison2.jpg/960px-Thomas_Edison2.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/27/Henry_Ford_portrait_1915_original_%283x4_cropped%29.png",
    "https://upload.wikimedia.org/wikipedia/commons/e/e1/Alexander_the_Great_mosaic.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b6/Gilbert_Stuart_Williamstown_Portrait_of_George_Washington.jpg",
    "https://cdn.britannica.com/28/247228-138-D7EB7659/how-did-Napoleon-become-a-legend.jpg?w=800&h=450&c=crop",
    "https://cdn.britannica.com/23/62223-050-D8BF8591/President-Abraham-Lincoln-painting-George-Healy-1887-National-Portrait-Gallery.jpg",
    "https://cdn.britannica.com/93/173193-050-639D3239/Nelson-Mandela.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/9d/Charles_Darwin%2C_English_naturlist%2C_colored.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Aristotle_Altemps_Inv8575.jpg/960px-Aristotle_Altemps_Inv8575.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/960px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/The-Last-Supper-Restored-Da-Vinci_32x16.jpg/2560px-The-Last-Supper-Restored-Da-Vinci_32x16.jpg",
    "https://res.cloudinary.com/aenetworks/image/upload/v1737388167/hith-sistine-chape-2.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/1200px-The_Night_Watch_-_HD.jpg",
    "https://storage.googleapis.com/pod_public/1300/257955.jpg",
    "https://biographics.org/wp-content/uploads/2019/01/Gautam_buddha_in_meditation-2.gif",
    "https://www.tsemrinpoche.com/wp-content/uploads/2016/06/EmperorAshoka029.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiSeKs9c2R47oa6ZZ1PEtrOsaWpZ5N-HA0nH0OLdBDODBWHhK4iHeshvN9za7p-f6MKzsX1JvT0dGOLNBx7F0zYP9OOKdz7J46c3NSO9fR_-HuH-AZ49xwlExui_JItc-M6C-USJaxjQHzv/s1600/aryabhata-5+%25281%2529.jpg",
    "https://res.cloudinary.com/jerrick/image/upload/c_scale,f_jpg,q_auto/620f2b64d03c50001fed49bd.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Maharana_Pratap_By_Surendra_Singh_Shaktawat.jpg/960px-Maharana_Pratap_By_Surendra_Singh_Shaktawat.jpg",
    "https://gosharpener.com/content/uploads/photos/2025/02/sngine_40b788ce83c27efe0669ee3f8df3088a.jpg",
    "https://medievalists.gumlet.io/wp-content/uploads/2018/11/Photo15-1002x10241.gif?format=webp&compress=true&quality=80&w=376&dpr=2.6",
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/Aung_San_Suu_Kyi_visited_the_European_Commission%2C_met_with_Federica_Mogherini_%2812%29_%28cropped%29.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Jose_Rizal_full.jpg/844px-Jose_Rizal_full.jpg",
    "https://wzz.ipn.gov.pl/dokumenty/zalaczniki/121/121-5557.jpg",
    "https://www.hungarianconservative.com/wp-content/uploads/2023/12/Kossuth_Lajos-on-postcard-719x1024.jpg",
    "https://i0.wp.com/epthinktank.eu/wp-content/uploads/2022/05/EPRS-Briefing-649423-Vaclav-Havel-FINAL.png?fit=1000%2C663&ssl=1",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Subhas_Chandra_Bose_NRB.jpg/960px-Subhas_Chandra_Bose_NRB.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/93/Orhan_Pamuk_2009_Shankbone.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/81/Mevlana-celaleddin-i-rumi-1.jpg",
    "https://api.curtisbrown.co.uk/media/91805/show/square",
    "https://images.prismic.io/barnebys/Z-QiQHdAxsiBv77n_Untitleddesign.png?w=1200&h=600&fit=crop&crop=faces&auto=format%2Ccompress&cs=tinysrgb",
    "https://img.artlogic.net/w_1320,h_1320,c_limit/exhibit-e/62f52bf90af321abff00fe82/dc98e0fa9610505cd9da6b36dc45458a.jpeg",
    "https://miro.medium.com/v2/1*Ut3IujnMsEIFgx3iflwcuw.jpeg",
    "https://static01.nyt.com/images/2022/07/04/obituaries/00Brook-01/merlin_162357960_204a0b71-5181-4c8c-86b3-75004af83adf-superJumbo.jpg",
    "https://www.theheritagelab.in/wp-content/uploads/2021/06/CJ_40tjUYAArn9D.jpg",
    "https://miro.medium.com/v2/resize:fit:1400/1*nV5S_R05CX892jlAfyU-Bw.png",
  ],
};

// --- Utility Functions ---
function showMessage(text) {
  MESSAGE_TEXT.textContent = text;
  MESSAGE_BOX.style.display = "flex";
}

function getRandomPoster(topicKey) {
  const images = IMAGE_TOPICS[topicKey];
  if (!images || images.length === 0) return null;

  let poster;
  do {
    const randomIndex = Math.floor(Math.random() * images.length);
    poster = images[randomIndex];
  } while (poster === lastPoster && images.length > 1);
  lastPoster = poster;
  return poster;
}

function getClipPath(size) {
  return "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
}

// --- Core Game Logic ---
function createPuzzle() {
  const selectedTopic = TOPIC_SELECT.value;
  SIZE = parseInt(LEVEL_SELECT.value, 10);
  PIECE_SIZE = CONTAINER_SIZE / SIZE;

  CONTAINER.innerHTML = "";
  pieces = [];

  currentPoster = getRandomPoster(selectedTopic);

  if (!currentPoster) {
    showMessage(`No images found for topic: ${selectedTopic}.`);
    return;
  }

  HINT_BOX.style.backgroundImage = `url('${currentPoster}')`;

  CONTAINER.style.setProperty("--grid-size", SIZE);
  CONTAINER.style.width = `${CONTAINER_SIZE}px`;
  CONTAINER.style.height = `${CONTAINER_SIZE}px`;

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const piece = document.createElement("div");
      piece.className = "piece";

      const correctLeft = col * PIECE_SIZE;
      const correctTop = row * PIECE_SIZE;

      piece.dataset.correctLeft = correctLeft;
      piece.dataset.correctTop = correctTop;

      piece.style.left = `${Math.random() * (CONTAINER_SIZE - PIECE_SIZE)}px`;
      piece.style.top = `${Math.random() * (CONTAINER_SIZE - PIECE_SIZE)}px`;

      piece.style.width = `${PIECE_SIZE}px`;
      piece.style.height = `${PIECE_SIZE}px`;
      piece.style.backgroundImage = `url('${currentPoster}')`;
      piece.style.backgroundPosition = `-${correctLeft}px -${correctTop}px`;
      piece.style.backgroundSize = `${CONTAINER_SIZE}px ${CONTAINER_SIZE}px`;
      piece.style.clipPath = getClipPath(PIECE_SIZE);
      piece.dataset.snapped = "false";

      CONTAINER.appendChild(piece);
      pieces.push(piece);
    }
  }

  // Reset hint counter for new puzzle
  hintUses = 0;
  updateHintButton();

  enableDragging();
}

// --- Hint button logic with 3-use limit + 5-second hold limit ---
function updateHintButton() {
  HINT_BTN.textContent = `Hint (${MAX_HINTS - hintUses} left)`;
  if (hintUses >= MAX_HINTS) {
    HINT_BTN.disabled = true;
    HINT_BTN.style.opacity = "0.6";
  } else {
    HINT_BTN.disabled = false;
    HINT_BTN.style.opacity = "1";
  }
}

function showHint() {
  if (hintUses >= MAX_HINTS) return;
  hintHeld = true;
  HINT_BOX.style.display = "block";

  // Automatically hide hint after 5 seconds
  hintTimeout = setTimeout(() => {
    if (hintHeld) {
      hideHint();
      hintUses++;
      updateHintButton();
    }
  }, 3000);
}

function hideHint() {
  hintHeld = false;
  HINT_BOX.style.display = "none";
  clearTimeout(hintTimeout);
}

// Mouse events
HINT_BTN.addEventListener("mousedown", showHint);
HINT_BTN.addEventListener("mouseup", () => {
  if (hintHeld && hintUses < MAX_HINTS) {
    hintUses++;
    updateHintButton();
  }
  hideHint();
});
HINT_BTN.addEventListener("mouseleave", hideHint);

// Touch events
HINT_BTN.addEventListener("touchstart", (e) => {
  e.preventDefault();
  showHint();
});
HINT_BTN.addEventListener("touchend", (e) => {
  e.preventDefault();
  if (hintHeld && hintUses < MAX_HINTS) {
    hintUses++;
    updateHintButton();
  }
  hideHint();
});

// --- Restart Puzzle Button ---
const RESTART_BTN = document.getElementById("restartBtn");

RESTART_BTN.addEventListener("click", () => {
  if (!currentPoster) return;

  // Clear container
  CONTAINER.innerHTML = "";
  pieces = [];

  // Recreate puzzle pieces for the same image and level
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const piece = document.createElement("div");
      piece.className = "piece";

      const correctLeft = col * PIECE_SIZE;
      const correctTop = row * PIECE_SIZE;

      piece.dataset.correctLeft = correctLeft;
      piece.dataset.correctTop = correctTop;

      piece.style.left = `${Math.random() * (CONTAINER_SIZE - PIECE_SIZE)}px`;
      piece.style.top = `${Math.random() * (CONTAINER_SIZE - PIECE_SIZE)}px`;

      piece.style.width = `${PIECE_SIZE}px`;
      piece.style.height = `${PIECE_SIZE}px`;
      piece.style.backgroundImage = `url('${currentPoster}')`;
      piece.style.backgroundPosition = `-${correctLeft}px -${correctTop}px`;
      piece.style.backgroundSize = `${CONTAINER_SIZE}px ${CONTAINER_SIZE}px`;
      piece.style.clipPath = getClipPath();
      piece.dataset.snapped = "false";

      CONTAINER.appendChild(piece);
      pieces.push(piece);
    }
  }

  hintUses = 0;
  updateHintButton();
  enableDragging();
  startTimer();
});

// --- Drag Logic ---
function dragStart(e) {
  if (hintHeld) return; // disable dragging while hint is held

  if (e.type.startsWith("touch")) e.preventDefault();

  const piece = e.currentTarget;
  if (piece.dataset.snapped === "true") return;

  selectedPiece = piece;
  isDragging = true;

  const clientX = e.clientX || e.touches[0].clientX;
  const clientY = e.clientY || e.touches[0].clientY;

  const rect = piece.getBoundingClientRect();
  offsetX = clientX - rect.left;
  offsetY = clientY - rect.top;

  selectedPiece.classList.add("dragging");
  CONTAINER.appendChild(selectedPiece);
  selectedPiece.style.borderColor = "transparent";
}

function dragMove(e) {
  if (!selectedPiece || !isDragging) return;

  const clientX = e.clientX || e.touches[0].clientX;
  const clientY = e.clientY || e.touches[0].clientY;

  const containerRect = CONTAINER.getBoundingClientRect();
  let newLeft = clientX - containerRect.left - offsetX;
  let newTop = clientY - containerRect.top - offsetY;

  // --- Keep pieces inside the puzzle area ---
  if (newLeft < 0) newLeft = 0;
  if (newTop < 0) newTop = 0;
  if (newLeft > CONTAINER_SIZE - PIECE_SIZE)
    newLeft = CONTAINER_SIZE - PIECE_SIZE;
  if (newTop > CONTAINER_SIZE - PIECE_SIZE)
    newTop = CONTAINER_SIZE - PIECE_SIZE;

  selectedPiece.style.left = `${newLeft}px`;
  selectedPiece.style.top = `${newTop}px`;
}

function dragEnd() {
  if (!selectedPiece || !isDragging) return;

  const piece = selectedPiece;
  isDragging = false;

  const correctLeft = parseFloat(piece.dataset.correctLeft);
  const correctTop = parseFloat(piece.dataset.correctTop);
  const currentLeft = parseFloat(piece.style.left);
  const currentTop = parseFloat(piece.style.top);

  const isSnapped =
    Math.abs(currentLeft - correctLeft) < SNAP_TOLERANCE &&
    Math.abs(currentTop - correctTop) < SNAP_TOLERANCE;

  if (isSnapped) {
    piece.style.left = `${correctLeft}px`;
    piece.style.top = `${correctTop}px`;
    piece.dataset.snapped = "true";
  } else {
    piece.style.borderColor = "red";
    setTimeout(() => {
      if (piece.dataset.snapped !== "true") {
        piece.style.borderColor = "transparent";
      }
    }, 300);
  }

  piece.classList.remove("dragging");
  selectedPiece = null;
  checkCompletion();
}

function enableDragging() {
  document.removeEventListener("mousemove", dragMove);
  document.removeEventListener("mouseup", dragEnd);
  document.removeEventListener("touchmove", dragMove);
  document.removeEventListener("touchend", dragEnd);

  pieces.forEach((piece) => {
    piece.removeEventListener("mousedown", dragStart);
    piece.addEventListener("mousedown", dragStart);

    piece.removeEventListener("touchstart", dragStart);
    piece.addEventListener("touchstart", dragStart, { passive: false });
  });

  document.addEventListener("mousemove", dragMove);
  document.addEventListener("mouseup", dragEnd);
  document.addEventListener("touchmove", dragMove, { passive: false });
  document.addEventListener("touchend", dragEnd);
}

// --- Completion Check ---
function checkCompletion() {
  if (pieces.every((p) => p.dataset.snapped === "true")) {
    pieces.forEach((p) => (p.style.borderColor = "transparent"));
    showMessage(
      `🎉 Puzzle Completed! You solved the ${SIZE}x${SIZE} challenge!`
    );

    setTimeout(() => {
      CONTAINER.innerHTML = "";
      const fullImage = document.createElement("div");
      fullImage.style.width = `${CONTAINER_SIZE}px`;
      fullImage.style.height = `${CONTAINER_SIZE}px`;
      fullImage.style.backgroundImage = `url('${currentPoster}')`;
      fullImage.style.backgroundSize = `${CONTAINER_SIZE}px ${CONTAINER_SIZE}px`;
      fullImage.style.backgroundPosition = "center";
      fullImage.style.backgroundRepeat = "no-repeat";
      fullImage.style.borderRadius = "8px";
      CONTAINER.appendChild(fullImage);
    }, 1000);
  }
}

// --- Event Listeners & Initialization ---
NEXT_PUZZLE_BTN.addEventListener("click", createPuzzle);
TOPIC_SELECT.addEventListener("change", createPuzzle);
LEVEL_SELECT.addEventListener("change", createPuzzle);

createPuzzle();
