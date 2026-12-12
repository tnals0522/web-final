/* 페이지: 플러스원(pages/내아이디/index.html)   만든 사람: 이름(GitHub 아이디)
   맡은 기능: 플러스원 페이지(쓰는 API: API 이름, 키 이름)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

let news = [];
let movies = [];

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(4단계). 주석을 따라 여러분이 채웁니다
async function loadPlusOne(day = yesterday(), title = "어제의 기사") {
  const result = document.getElementById("result");
  const key = getKey("DATA_GO_KR_KEY");   // 내 폴더 keys.js의 키(내 API의 키 이름으로 바꿈. 대문자와 밑줄, _KEY로 끝냄)
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다");
    return;
  }
  setState(result, "loading", "불러오는 중입니다.");
  try {
    // 1. 주소 조립: 키는 위의 key를 넣고(공공데이터포털은 Encoding 키 그대로), 입력값은 encodeURIComponent로 감쌉니다.
    //    예(공공데이터포털 TourAPI 대전 관광지, 요청 값은 활용가이드 최신판에서 확인):
    //    const url = "https://apis.data.go.kr/B551011/KorService2/areaBasedList2?serviceKey=" + key +
    //      "&MobileOS=ETC&MobileApp=Web&_type=json&numOfRows=10&pageNo=1&areaCode=3";
    // 2. 불러오기: const data = await fetchJSON(url);  (XML만 주는 API는 fetchXML(url, "item"))
    // 3. 응답 경로 찾기: console.log(data)로 펼쳐 보며 화면에 쓸 값의 경로를 찾습니다(예: data.response.body.items.item).
    // 4. 화면에 넣기: setState(result, "done", "") 뒤 값을 result에 넣습니다(HTML로 넣을 때는 escapeHTML).
    //    0건이면 setState(result, "empty", "찾은 결과가 없습니다.")

    const yesterdayUrl = `https://api.nytimes.com/svc/search/v2/articlesearch.json?begin_date=${day}&end_date=${day}&api-key=` + key;
    const data = await fetchJSON(yesterdayUrl);
    const docs = data.response.docs
    news = []; // 뉴스 배열을 초기화해야 어제의 기사 => 검색 기사로 변환 가능

    for (const doc of docs) {
      let keywordList = [];

      if (doc.keywords) {
        for (const k of doc.keywords) {
          if (k.value.startsWith("Content Type:")) { // 교재에 없는 문법 키워드에 뭐 이상한 콘텐츠 타입같은게 있어서 그거 제외하려고 추가
            continue;
          }
          keywordList.push(k.value);
        }
      }

      news.push({
        title: doc.headline.main || "제목이 없습니다.",
        subTitle: doc.headline.kicker || "소제목이 없습니다.",
        author: doc.byline.original || "기자 이름이 등재되어있지 않습니다.",
        summary: (doc.abstract || "").trim() || "요약이 없습니다.",
        url: doc.web_url || "원문 링크가 없습니다.",
        source: doc.source || "언론사 출처가 없습니다.",
        date: doc.pub_date ? doc.pub_date.slice(0, 10) : "날짜가 없습니다.",
        keywords: keywordList,
      })

    }
    setState(result, "done", "")
    renderNews(news, title);

  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}
loadPlusOne();


// 기사 그리기
function renderNews(news, title) {
  const result = document.getElementById("result");
  result.innerHTML = "";

  innerTitle = document.getElementById("news-title");
  innerTitle.textContent = `${title}`;

  for (const n of news) {
    const card = document.createElement("article");
    card.className = "card";

    let keywordText = "키워드가 없습니다.";
    if (n.keywords.length > 0) {
      keywordText = n.keywords.join(", ");
    }

    let linkOrigin = "원문 링크가 없습니다.";
    if (n.url !== "원문 링크가 없습니다.") {
      linkOrigin = `<a href="${escapeHTML(n.url)}" target="_blank">원문 기사 보기</a>`;
    }

    card.innerHTML = `
      <div class="info">
        <h2>${escapeHTML(n.title)}</h2>
        <p class="subtitle">${escapeHTML(n.subTitle)}</p>
        <p class="meta">${escapeHTML(n.source)} | ${escapeHTML(n.date)} | ${escapeHTML(n.author)}</p>
        <b><p class="summary">${escapeHTML(n.summary)}</p></b>
        <p class="keywords">키워드: ${escapeHTML(keywordText)}</p>
        ${linkOrigin}
      </div>`;
    result.appendChild(card);
  }

  if (news.length === 0) {
    setState(result, "empty", "검색 결과가 없습니다.");
  }
}

// 영화 검색으로 기사 찾기
async function renderSearchMovies(keyword) {
  const result = document.getElementById("result");
  result.innerHTML = "";

  innerTitle = document.getElementById("news-title");
  innerTitle.textContent = `"${keyword}"의 검색 결과`

  setState(result, "loading", "검색 결과를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("search/movie", { query: keyword }));
    movies = data.results;

    if (movies.length === 0) {
      setState(result, "empty", "검색 결과가 없습니다.");
      return;
    }

    setState(result, "done", "");

    for (const m of movies) {
      const card = document.createElement("article");
      card.className = "card";

      let posterimg;
      if (m.poster_path === null) {
        card.classList.add("no-poster");
        posterimg = `<div class="poster-fallback">${escapeHTML(m.title[0])}</div>`;
      } else {
        posterimg = `<img class="poster" src="${posterUrl(m.poster_path, "w342")}" alt="${escapeHTML(m.title)} 포스터">`;
      }

      card.innerHTML = `
      ${posterimg}
      <div class="info">
        <h2>${escapeHTML(m.title)}</h2>
      </div>`;

      // 기본 플러스원 페이지에는 버튼이 없어서 외부에 리스너를 두면 요소를 찾을 수 없기에 내부에 리스너를 두어 검색 결과 페이지에서만 버튼 및 리스너에 접근할 수 있도록 함
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${m.release_date || "개봉일 미정"}(기사보기)`;

      btn.addEventListener("click", () => {
        const date = m.release_date.replaceAll("-", "")
        // console.log("클릭 발생!", date);
        loadPlusOne(date, `[${m.release_date}] 날의 기사`);
      });

      card.querySelector(".info").appendChild(btn);
      result.appendChild(card);
    }

  } catch (err) {
    setState(result, "error", "검색 결과를 불러오지 못했습니다.(" + err.message + ")");
    return;
  }
}

// 날짜 검색으로 기사 찾기
function renderSearchDay(date) {
  const result = document.getElementById("result");

  // 예외 처리
  if (!date.includes("-")) {
    setState(result, "error", "검색 결과를 불러오지 못했습니다. (날짜 형식을 맞춰 주세요 => ex: 2017-08-17)");
    return;
  }

  const parts = date.split("-");

  if (parts.length !== 3) {
    setState(result, "error", "검색 결과를 불러오지 못했습니다. (날짜 형식을 맞춰 주세요 => ex: 2017-08-17)");
    return;
  }

  if (parts[0].length !== 4 || parts[1].length !== 2 || parts[2].length !== 2) {
    setState(result, "error", "검색 결과를 불러오지 못했습니다. (날짜 형식을 맞춰 주세요 => ex: 2017-08-17)");
    return;
  }

  const newDate = date.replaceAll("-", "").trim();

  const isNum = Number(newDate)
  if (Number.isNaN(isNum)) {
    setState(result, "error", "검색 결과를 불러오지 못했습니다. (날짜 형식을 맞춰 주세요 => ex: 2017-08-17)");
    return;
  }
  // 여기까지 예외 처리(하이픈이 있는지, 하이픈을 두고 문자열 개수는 맞는지, 문자열의 길이는 맞는지, 숫자는 맞는지)

  // 사용자 입력 날짜를 파라미터로 loadPlusOne() 호출
  loadPlusOne(newDate, `[${date}] 날의 기사`);
};



// 리스너 영역

// 영화 검색 리스너
document.getElementById("movie-q").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const keyword = e.target.value.trim();
  if (keyword === "") {
    loadPlusOne();
  } else {
    renderSearchMovies(keyword);
  }
});

// 날짜 검색 리스너
document.getElementById("date-q").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const date = e.target.value.trim();
  if (date === "") {
    loadPlusOne();
  } else {
    renderSearchDay(date);
  }
})