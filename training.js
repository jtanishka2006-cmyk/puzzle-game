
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
const MAX_HINTS = 2;
let hintTimeout; // to auto-hide after 5 sec

let timer; // holds the interval
let seconds = 0; // counts total seconds



// Image collections organized by topic
const IMAGE_TOPICS = {
  anime: [
    "https://w0.peakpx.com/wallpaper/743/317/HD-wallpaper-attack-on-titan-anime-japan-power.jpg",
    "https://media.printler.com/media/photo/190929.jpg?rmode=crop&width=638&height=900",
    "https://static-01.daraz.lk/p/663d63f30aaa7362f93c23fe47bc47d7.jpg",
    "https://i.ebayimg.com/images/g/qXsAAOSw8DZfjJmM/s-l1200.jpg",
    "https://4kwallpapers.com/images/wallpapers/dandadan-vertical-720x1280-20272.jpg",
    "https://wallpapers.com/images/hd/one-piece-art-iphone-6cakwu3a3exyh3p3.jpg",
    "https://m.media-amazon.com/images/M/MV5BYTliMTU1OTEtOTE0Yi00YmUxLWFiN2YtYzBlNzdkNjg2MmY3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BYWFmMWE4YTMtMWViNS00NzI5LTljZGUtMGM1YTFkNmMzZjE3XkEyXkFqcGc@._V1_.jpg",
    "https://image.tmdb.org/t/p/original/93aBMw8mTJI8ueaXTEirtBY2Rd1.jpg",
    "https://m.media-amazon.com/images/M/MV5BZWJlNTgzODQtNTM1My00MTAxLWE2ZDItMzQ2ODMwZTYzMjNmXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzAwNTg5MzYtMTJmZS00ZGRkLWI5ZTItZmQ0ZWM3MTM4M2E5XkEyXkFqcGc@._V1_.jpg",
    "https://static.posters.cz/image/750/272856.jpg",
  ],
  movies: [
    "https://media.posterstore.com/site_images/68631ac97d2ae084e18280b6_818168986_WB0001-5.jpg?auto=compress%2Cformat&fit=max&w=3840",
    "https://whatsondisneyplus.b-cdn.net/wp-content/uploads/2023/08/F2ftOnybEAAyfMI1.jpeg",
    "https://m.media-amazon.com/images/M/MV5BZWU4NDY0ODktOGI3OC00NWE1LWIwYmQtNmJiZWU3NmZlMDhkXkEyXkFqcGc@._V1_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzJiN2UyZjgtMjQ3MS00MDhhLTg5ZDItZmVjMTU3MTcwNzE4XkEyXkFqcGc@._V1_.jpg",
    "https://www.movieposters.com/cdn/shop/products/avatar-the-way-of-water_sncuhzap_1024x1024.jpg?v=1669382994",
    "https://creativereview.imgix.net/uploads/2023/12/Oppenheimer.jpg?auto=compress,format&crop=faces,entropy,edges&fit=crop&q=60&w=1263&h=2000",
    "https://m.media-amazon.com/images/I/61yzzySjniL.jpg",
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
    "https://wallpapers.com/images/hd/white-temple-japanese-nature-lr3lcegfxt4q8ibv.jpg",
    "https://img.freepik.com/free-photo/samurai-warrior-night-by-lake_23-2151995180.jpg?semt=ais_incoming&w=740&q=80",
    "https://www.shutterstock.com/shutterstock/videos/3499107859/thumb/1.jpg?ip=x480",
  ],
  animals: [
    "https://hips.hearstapps.com/hmg-prod/images/dog-puppy-on-garden-royalty-free-image-1586966191.jpg?crop=0.752xw:1.00xh;0.175xw,0&resize=1200:*",
    "https://media.4-paws.org/d/2/5/f/d25ff020556e4b5eae747c55576f3b50886c0b90/cut%20cat%20serhio%2002-1813x1811-720x719.jpg",
    "https://academy.allaboutbirds.org/wp-content/uploads/2015/07/Painted_Bunting_male_Birdhsare_Tim_Hopwood.jpg",
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YmlyZHxlbnwwfHwwfHx8MA%3D%3D&fm=jpg&q=60&w=3000",
    "https://lh7-us.googleusercontent.com/f-zhn1fVem_NoW9ELOGQ21EZeHbdNLfKw3tfFblttScX3olF8qtHU-Xmc9JfAqueBmd-8c7DBXjwXJ4sRM8VJ1ZEBqXT7dQ-UztmVkWrDaOIfWSFzkua19JGC443paSjvYud9-tmv4_V-72GRA88TIY",
    "https://d1jyxxz9imt9yb.cloudfront.net/medialib/4659/image/s1300x1300/AdobeStock_331202050_538219_reduced.jpg",
    "https://images.twinkl.co.uk/tw1n/image/private/t_630/u/ux/frog-2_ver_1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/15/EasternGraySquirrel_GAm.jpg",
  ],
  games: [
    "https://store-images.s-microsoft.com/image/apps.17382.13510798887677013.afcc99fc-bdcc-4b9c-8261-4b2cd93b8845.49beb011-7271-4f15-a78b-422c511871e4",
    "https://cdn1.epicgames.com/offer/cbd5b3d310a54b12bf3fe8c41994174f/EGS_VALORANT_RiotGames_S1_2560x1440-4f0cdb8f0cb0d06ea289ed24b28819b7",
    "https://i.pinimg.com/originals/53/30/6f/53306f0487c93246e1ae2976832e7e95.jpg",
    "https://m.media-amazon.com/images/M/MV5BODQzNzJjY2QtY2Y2YS00OWJmLTlkZWMtMmNmMmE2NTg1MjQzXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://m.media-amazon.com/images/M/MV5BMzFiM2Y3NmMtNDY3MC00MThhLWFhNmYtZjIzMDNjZmNhMTdhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    "https://files.ekmcdn.com/allwallpapers/images/angry-birds-91-5x61cm-gaming-poster-37928-p.jpg",
    "https://cdn1.epicgames.com/offer/04f58664c247401782ff01d9e245d778/EGS_RajiAnAncientEpic_NoddingHeadsGames_S2_1200x1600-9c96b30cd8ae1076276db790b9f9b0cb",
    "https://cdn1.epicgames.com/offer/076207fa2b5c4803a636af606c3c28b7/SMITE-Hero-1920x1080_jan25_1920x1080-8298c71910dfb6659d18046770ac29a8",
    "https://m.media-amazon.com/images/I/81uB4CWqv4L._AC_UF1000,1000_QL80_.jpg",
  ],
  sports: [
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
    "https://i.pinimg.com/736x/d2/f5/b4/d2f5b46012b0c00d29bbfe0ce6caae11.jpg",
    "https://i.pinimg.com/736x/9a/11/68/9a1168f599ad01da645b35185ad669c0.jpg",
    "https://i.pinimg.com/736x/20/7d/3a/207d3acd22a4d62404df123da4396e5d.jpg",
    "https://i.pinimg.com/736x/5d/26/8d/5d268dfc4c913042cd368ea1c413791e.jpg",
  ],
  "tv-shows": [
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
    "https://hips.hearstapps.com/hmg-prod/images/2025-tesla-cybertruck-3-672e75cce7814.jpg?crop=0.608xw:0.515xh;0.0992xw,0.400xh&resize=1200:*",
    "https://www.amalgamcollection.com/cdn/shop/files/Heroimagewideedit_bcc2e298-11a2-46c5-9e78-939df684c607_2000x850_crop_center.jpg?v=1744720257",
  ],
  computer: [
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
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/1200px-The_Night_Watch_-_HD.jpg",
    "https://storage.googleapis.com/pod_public/1300/257955.jpg",
    "https://biographics.org/wp-content/uploads/2019/01/Gautam_buddha_in_meditation-2.gif",
    "https://www.tsemrinpoche.com/wp-content/uploads/2016/06/EmperorAshoka029.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiSeKs9c2R47oa6ZZ1PEtrOsaWpZ5N-HA0nH0OLdBDODBWHhK4iHeshvN9za7p-f6MKzsX1JvT0dGOLNBx7F0zYP9OOKdz7J46c3NSO9fR_-HuH-AZ49xwlExui_JItc-M6C-USJaxjQHzv/s1600/aryabhata-5+%25281%2529.jpg",
    "https://res.cloudinary.com/jerrick/image/upload/c_scale,f_jpg,q_auto/620f2b64d03c50001fed49bd.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Maharana_Pratap_By_Surendra_Singh_Shaktawat.jpg/960px-Maharana_Pratap_By_Surendra_Singh_Shaktawat.jpg",
    "https://gosharpener.com/content/uploads/photos/2025/02/sngine_40b788ce83c27efe0669ee3f8df3088a.jpg",
    "https://medievalists.gumlet.io/wp-content/uploads/2018/11/Photo15-1002x10241.gif?format=webp&compress=true&quality=80&w=376&dpr=2.6",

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
