
// ====================================
// 한국도로공사 휴게소 API 연결
// 인증키는 Cloudflare Worker에 보관
// ====================================

// 실제 배포한 Worker 주소로 변경하세요.
const REST_API_PROXY =
  "https://catch-dogong-cat.ericaqj324.workers.dev";

async function getRestStops() {
  const response = await fetch(
    `${REST_API_PROXY}/api/rest-stops`
  );

  if (!response.ok) {
    throw new Error("휴게소 정보를 불러오지 못했습니다.");
  }

  const result = await response.json();

  if (!Array.isArray(result.items)) {
    throw new Error("휴게소 데이터 형식이 올바르지 않습니다.");
  }

  return result.items.map(item => ({
    id: item.unitCode || "",
    name: item.unitName || "",
    route: item.routeName || "",
    routeNo: item.routeNo || "",
    x: item.xValue || "",
    y: item.yValue || ""
  }));
}

async function findRestStop(keyword) {
  const stops = await getRestStops();

  return stops.filter(stop =>
    stop.name.includes(keyword)
  );
}
