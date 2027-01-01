# 왜 그럴까 연구소 · 쇼츠 스튜디오

유튜브 쇼츠 · 틱톡 채널 **왜 그럴까 연구소** (`@whygeureolkalab`)의 공개 제작 허브입니다.
정적 HTML/CSS/JS 사이트로 GitHub Pages에서 서빙됩니다.

- 라이브: https://waatch8251610-jpg.github.io/why-lab-studio/
- 유튜브: https://youtube.com/@whygeureolkalab
- 틱톡: https://www.tiktok.com/@whygeureolkalab
- 기준일: 2027-01-01 (YouTube Studio 수치 2026-12-27 실측 · 최신 패키지 도로의 비밀 3부 = 시리즈 완결)

## 구성
| 경로 | 내용 |
|---|---|
| `index.html` · `styles.css` · `app.js` | 사이트 (5개 탭: 현황판 · 에피소드 & 프롬프트 · 제작 규칙 & 공식 · AI 회의실 · 뮤즈 연동) |
| `data.json` | 전체 데이터 (메타 · KPI · 마일스톤 · 성과 · 에피소드 · 예비 후보 · 규칙 · AI 회의실) |
| `prompts/` | 뮤즈 프롬프트 전문(`*.txt`)과 제작 패키지(`*.md`) — 최신 `ep06-powerline-balls.*` |
| `assets/ep03/` · `assets/ep04/` · `assets/ep05/` · `assets/ep06/` | 회차별 9:16 실사 베이스 이미지 4장 (WebP · JPG) |
| `assets/ep06/hyperframes/` | 도식 #1(컷 2 · 5~10초) HyperFrames 모션 인포그래픽 5초 MP4 · 포스터 · 사용 안내 |
| `llms.txt` | AI·크롤러용 플레인 텍스트 안내 |

## 뮤즈(Muse) 연동
로그인 없이 `data.json`, `prompts/*.txt`, `assets/ep03/*`를 그대로 열 수 있습니다.
자세한 목록은 사이트의 **뮤즈 연동** 탭 또는 `llms.txt`를 참고하세요.

## 로컬 확인
```bash
python3 -m http.server 8000
# http://localhost:8000/
```

## 배포
`main` 브랜치 루트(`/`)에서 GitHub Pages로 자동 배포됩니다. `.nojekyll` 포함.
