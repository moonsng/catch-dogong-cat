
// ====================================
// 도공냥이를 잡아라!
// Main Game Logic
// ====================================

let currentStation = null;
let currentQuestionIndex = 0;
let isAnswered = false;

let collectedCats = JSON.parse(
  localStorage.getItem("dogongCollection") || "[]"
);


// DOM
const screens = document.querySelectorAll(".screen");

const $ = (id) => document.getElementById(id);


// 화면 전환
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


// QR코드 URL에서 휴게소 ID 가져오기
function getStationId() {

  const params = new URLSearchParams(
    window.location.search
  );

  return params.get("rest");
}


// 휴게소 정보 불러오기
function loadStation(stationId) {

  const station = REST_STOPS[stationId];

  if (!station) {
    alert("등록되지 않은 휴게소입니다.");
    showScreen("home-screen");
    return;
  }

  currentStation = station;

  $("station-name").textContent = station.name;
  $("station-route").textContent =
    `${station.route} · ${station.region}`;

  $("cat-name").textContent = station.cat.name;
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

  $("quiz-start-btn").disabled =
    isCollected(station.cat.id);

  // 캐릭터 등장
  $("station-screen")
    .querySelector(".character-image")
    .textContent = station.cat.emoji;

  showScreen("station-screen");
}


// 포획 여부 확인
function isCollected(catId) {
  return collectedCats.some(
    cat => cat.id === catId
  );
}


// 퀴즈 시작
function startQuiz() {

  currentQuestionIndex = 0;
  isAnswered = false;

  showScreen("quiz-screen");

  renderQuestion();
}


// 퀴즈 출력
function renderQuestion() {

  const quiz =
    currentStation.quiz[currentQuestionIndex];

  $("quiz-progress").textContent =
    `QUESTION ${currentQuestionIndex + 1} / ${currentStation.quiz.length}`;

  $("question").textContent = quiz.question;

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


// 정답 확인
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

      // 오답은 재도전
      renderQuestion();

    }, 2200);

  }

}


// 캐릭터 포획
function catchCat() {

  const cat = currentStation.cat;

  const alreadyCollected = isCollected(cat.id);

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


// 도감 출력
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


// 이벤트 연결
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


// 초기 실행
const stationId = getStationId();

if (stationId) {
  loadStation(stationId);
} else {
  showScreen("home-screen");
}
