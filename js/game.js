
// ====================================
// 도공냥이를 잡아라!
// Main Game Logic + 한국도로공사 API 연동
// ====================================

let currentStation = null;
let currentQuestionIndex = 0;
let isAnswered = false;

let collectedCats = JSON.parse(
  localStorage.getItem("dogongCollection") || "[]"
);

// 한국도로공사 API에서 가져온 휴게소 목록
let apiRestStops = [];

// API 연결 상태
let apiConnected = false;


// DOM
const screens = document.querySelectorAll(".screen");

const $ = (id) => document.getElementById(id);


// ====================================
// 한국도로공사 API 연결
// ====================================

// api.js에 정의된 getRestStops() 함수를 사용합니다.
// api.js가 먼저 로드되어 있어야 합니다.

async function initializeRestStopAPI() {

  try {

    if (typeof getRestStops !== "function") {
      throw new Error("getRestStops 함수를 찾을 수 없습니다.");
    }

    console.log("한국도로공사 API 연결 시도...");

    apiRestStops = await getRestStops();

    apiConnected = true;

    console.log(
      `휴게소 ${apiRestStops.length}개 정보를 불러왔습니다.`,
      apiRestStops
    );

    return true;

  } catch (error) {

    apiConnected = false;

    console.error("휴게소 API 연결 실패:", error);

    return false;

  }

}


// API 휴게소 정보와 기존 게임 데이터를 결합합니다.
function mergeStationData(stationId) {

  // 기존 data.js의 게임 데이터
  const localStation = REST_STOPS[stationId];

  // API에서 가져온 휴게소 정보
  const apiStation = apiRestStops.find(stop =>
    stop.id === stationId ||
    stop.unitCode === stationId
  );

  // 기존 게임 데이터가 있으면 우선 사용
  if (localStation) {

    if (!apiStation) {
      return localStation;
    }

    return {
      ...localStation,

      name: apiStation.name || localStation.name,
      route: apiStation.route || localStation.route,

      region:
        localStation.region || "",

      routeNo: apiStation.routeNo || "",
      x: apiStation.x || "",
      y: apiStation.y || ""
    };

  }

  // 기존 게임 데이터에는 없지만 API에는 있는 휴게소
  if (apiStation) {

    return createDefaultStation(apiStation);

  }

  return null;

}


// API에만 존재하는 휴게소의 기본 게임 데이터
function createDefaultStation(apiStation) {

  return {

    id: apiStation.id,

    name: apiStation.name,

    route: apiStation.route || "고속도로",

    region: "",

    routeNo: apiStation.routeNo || "",

    x: apiStation.x || "",

    y: apiStation.y || "",

    cat: {

      id: `cat_${apiStation.id}`,

      name: `${apiStation.name} 냥이`,

      emoji: "🐱",

      description:
        `${apiStation.name}에서 만나는 안전 지킴이 도공냥이!`

    },

    quiz: [

      {
        question:
          "고속도로 운전 중 졸음이 쏟아진다면 어떻게 해야 할까요?",

        answers: [
          "창문만 열고 계속 운전한다",
          "휴게소나 졸음쉼터에서 충분히 쉰다",
          "음악을 크게 틀고 운전한다",
          "속도를 높여 빨리 도착한다"
        ],

        correct: 1,

        explanation:
          "졸음운전은 매우 위험합니다. 휴게소나 졸음쉼터에서 충분히 쉬어주세요."
      },

      {
        question:
          "고속도로에서 안전거리를 유지하는 이유는 무엇일까요?",

        answers: [
          "연료를 절약하기 위해",
          "다른 차량을 추월하기 위해",
          "돌발 상황에서 충돌을 예방하기 위해",
          "운전 시간을 줄이기 위해"
        ],

        correct: 2,

        explanation:
          "안전거리는 앞차의 급정거나 돌발 상황에 대응할 시간을 확보해 줍니다."
      },

      {
        question:
          "운전 중 휴대전화를 사용하는 올바른 방법은 무엇일까요?",

        answers: [
          "신호 대기 중에는 사용한다",
          "한 손으로 운전하며 사용한다",
          "운전 중에는 사용하지 않는다",
          "짧은 통화는 괜찮다"
        ],

        correct: 2,

        explanation:
          "운전 중 휴대전화 사용은 사고 위험을 높입니다. 안전한 장소에 정차한 후 이용하세요."
      }

    ]

  };

}


// ====================================
// 화면 전환
// ====================================

function showScreen(screenId) {

  screens.forEach(screen => {
    screen.classList.add("hidden");
  });

  $(screenId).classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


// ====================================
// QR코드 URL에서 휴게소 ID 가져오기
// ====================================

function getStationId() {

  const params = new URLSearchParams(
    window.location.search
  );

  return params.get("rest");

}


// ====================================
// 휴게소 정보 불러오기
// ====================================

function loadStation(stationId) {

  const station = mergeStationData(stationId);

  if (!station) {

    alert(
      "등록되지 않은 휴게소입니다.\n휴게소 정보를 확인해 주세요."
    );

    showScreen("home-screen");

    return;

  }

  currentStation = station;

  $("station-name").textContent = station.name;

  $("station-route").textContent =
    `${station.route} · ${station.region || "전국 휴게소"}`;

  $("cat-name").textContent =
    station.cat.name;

  $("cat-description").textContent =
    station.cat.description;

  $("caught-status").textContent =
    isCollected(station.cat.id)
      ? "이미 포획한 도공냥이입니다! 🏆"
      : "아직 포획하지 못한 도공냥이예요!";

  $("quiz-start-btn").textContent =
    isCollected(station.cat.id)
      ? "다시 퀴즈 도전하기"
      : "안전 퀴즈 도전하기";

  // 이미 포획했어도 다시 퀴즈 도전 가능
  $("quiz-start-btn").disabled = false;

  // 캐릭터 등장
  $("station-screen")
    .querySelector(".character-image")
    .textContent = station.cat.emoji;

  showScreen("station-screen");

}


// ====================================
// 포획 여부 확인
// ====================================

function isCollected(catId) {

  return collectedCats.some(
    cat => cat.id === catId
  );

}


// ====================================
// 퀴즈 시작
// ====================================

function startQuiz() {

  if (!currentStation || !currentStation.quiz?.length) {

    alert("퀴즈 정보를 불러올 수 없습니다.");

    return;

  }

  currentQuestionIndex = 0;

  isAnswered = false;

  showScreen("quiz-screen");

  renderQuestion();

}


// ====================================
// 퀴즈 출력
// ====================================

function renderQuestion() {

  const quiz =
    currentStation.quiz[currentQuestionIndex];

  $("quiz-progress").textContent =
    `QUESTION ${currentQuestionIndex + 1} / ${currentStation.quiz.length}`;

  $("question").textContent =
    quiz.question;

  $("quiz-feedback").textContent = "";

  $("answer-list").innerHTML = "";

  isAnswered = false;

  quiz.answers.forEach((answer, index) => {

    const button = document.createElement("button");

    button.className = "answer-btn";

    button.textContent =
      `${index + 1}. ${answer}`;

    button.addEventListener("click", () => {

      checkAnswer(index);

    });

    $("answer-list").appendChild(button);

  });

}


// ====================================
// 정답 확인
// ====================================

function checkAnswer(selectedIndex) {

  if (isAnswered) return;

  isAnswered = true;

  const quiz =
    currentStation.quiz[currentQuestionIndex];

  const buttons =
    $("answer-list").querySelectorAll("button");

  buttons.forEach(button => {

    button.disabled = true;

  });

  if (selectedIndex === quiz.correct) {

    buttons[selectedIndex].classList.add("correct");

    $("quiz-feedback").textContent =
      "🎉 정답입니다! " + quiz.explanation;

    setTimeout(() => {

      currentQuestionIndex++;

      if (
        currentQuestionIndex <
        currentStation.quiz.length
      ) {

        renderQuestion();

      } else {

        catchCat();

      }

    }, 1600);

  } else {

    buttons[selectedIndex].classList.add("wrong");

    buttons[quiz.correct].classList.add("correct");

    $("quiz-feedback").textContent =
      "아쉬워요! " + quiz.explanation;

    setTimeout(() => {

      renderQuestion();

    }, 2200);

  }

}


// ====================================
// 캐릭터 포획
// ====================================

function catchCat() {

  const cat = currentStation.cat;

  const alreadyCollected =
    isCollected(cat.id);

  if (!alreadyCollected) {

    collectedCats.push({

      id: cat.id,

      name: cat.name,

      emoji: cat.emoji,

      station: currentStation.name,

      date: new Date().toLocaleDateString("ko-KR")

    });

    localStorage.setItem(
      "dogongCollection",
      JSON.stringify(collectedCats)
    );

  }

  $("result-title").textContent =
    alreadyCollected
      ? "퀴즈 도전 성공!"
      : "포획 성공!";

  $("result-character").textContent =
    cat.emoji;

  $("result-cat-name").textContent =
    cat.name;

  $("result-message").textContent =
    alreadyCollected
      ? "이미 만난 도공냥이와 다시 만났어요!"
      : `${currentStation.name}의 새로운 도공냥이를 획득했어요!`;

  showScreen("result-screen");

}


// ====================================
// 도감 출력
// ====================================

function renderCollection() {

  collectedCats = JSON.parse(
    localStorage.getItem("dogongCollection") || "[]"
  );

  $("collection-count").textContent =
    collectedCats.length;

  $("collection-list").innerHTML = "";

  if (collectedCats.length === 0) {

    $("collection-list").textContent =
      "아직 만난 도공냥이가 없어요!";

    return;

  }

  collectedCats.forEach(cat => {

    const card = document.createElement("div");

    card.className = "collection-card";

    const emoji = document.createElement("div");

    emoji.className = "collection-emoji";

    emoji.textContent = cat.emoji;

    const name = document.createElement("strong");

    name.textContent = cat.name;

    const station = document.createElement("p");

    station.textContent = cat.station;

    card.append(emoji, name, station);

    $("collection-list").appendChild(card);

  });

}


// ====================================
// 이벤트 연결
// ====================================

// 기존 데모 버튼
$("demo-btn").addEventListener("click", () => {

  loadStation("demo001");

});


$("quiz-start-btn").addEventListener(
  "click",
  startQuiz
);


$("collection-btn").addEventListener("click", () => {

  renderCollection();

  showScreen("collection-screen");

});


$("result-collection-btn").addEventListener(
  "click",
  () => {

    renderCollection();

    showScreen("collection-screen");

  }
);


$("home-btn").addEventListener("click", () => {

  showScreen("home-screen");

});


$("collection-home-btn").addEventListener(
  "click",
  () => {

    showScreen("home-screen");

  }
);


// ====================================
// 초기 실행
// ====================================

async function initializeGame() {

  const stationId = getStationId();

  // API 휴게소 데이터 불러오기
  await initializeRestStopAPI();

  // QR코드로 특정 휴게소 접속
  if (stationId) {

    loadStation(stationId);

  } else {

    showScreen("home-screen");

  }

}


// 게임 시작
initializeGame();
