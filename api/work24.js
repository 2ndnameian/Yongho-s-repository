/*
 * 고용24 훈련과정을 브라우저에서도 받을 수 있게 여는 통로.
 *
 * 수집 로직은 _lib/work24.js 에 이미 완성돼 있는데, 그동안 auto-collect(cron)만
 * 그 함수를 불렀다. 그래서 2026-12-04 처럼 cron 이 돌지 않은 주에는 사람이
 * 경쟁기관 스냅샷을 되살릴 방법이 아예 없었다(브라우저 수집 페이지는 네이버 뉴스만 본다).
 *
 * 여기서는 수집 로직을 새로 쓰지 않고 꺼내 주기만 한다. 인증키는 환경변수
 * WORK24_AUTH_KEY 그대로 쓰고, 키가 없거나 호출이 실패하면 errors 에 남겨
 * 조용한 0건이 되지 않게 한다.
 */

import { fetchWork24Courses } from "./_lib/work24.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  const parsed = parseInt(req.query.days, 10);
  const days = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), 60) : 7;

  try {
    const { orgs, errors, stats } = await fetchWork24Courses({ days });
    res.status(200).json({ orgs, errors, stats });
  } catch (e) {
    res.status(500).json({ orgs: [], errors: [{ org: "고용24", error: e.message }], stats: null });
  }
}
