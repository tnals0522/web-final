# 페이지 이름
- 한 줄 소개 : 사용자 검색 영화 개봉일, 어제 날짜, 사용자 입력 날짜를 통해 해당 날짜에 올라온 기사를 제공해주는 페이지입니다!
- 만든 사람 : 박현빈(binbin-ai)

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| Article Search API | The New York Times | https://api.nytimes.com/svc/search/v2/articlesearch.json?begin_date=YYYYMMDD&end_date=YYYYMMDD&api-key=KEY | DATA_GO_KR_KEY | NYT Developer Portal(https://developer.nytimes.com) : Nov 25, 2026, 4:38 AM |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "만든사람아이디", name: "페이지 이름" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- API 제공기관 : The New York Times
- 이용 조건 : 
비상업적 용도로만 사용해야합니다.
출처를 꼭 명시해야합니다.
호출 횟수에 제한이 존재합니다. (하루 500회, 분당 5회)