
 // ====================================
 // 한국도로공사 휴게소 API 연결
 // ====================================

const REST_API_PROXY =
  "https://catch-dogong-cat.ericaqj324.workers.dev";

async function getRestStops() {

  const response = await fetch(
    `${REST_API_PROXY}/api/rest-stops`
  );

  if (!response.ok) {
    throw new Error(
      `휴게소 API 오류: HTTP ${response.status}`
    );
  }

  const result = await response.json();

  if (!Array.isArray(result.items)) {
    throw new Error(
      "휴게소 데이터 형식이 올바르지 않습니다."
    );
  }

  return result.items.map(item => ({

    id: String(item.unitCode || "").trim(),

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
