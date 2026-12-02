# 배송기사 이탈 예측과 리텐션 정책 — 기말과제 발표 웹사이트

- **발표자**: 정윤수 (20213038) · 한림대학교 경영학과
- **과목**: AI 스마트워크 (2026학년도 2학기)
- **구성**: `HOME` → `E-BOOK` → `MOTION EFFECT` → `PRESENTATION`

## 폴더 및 파일 구조

- `index.html`, `assets/style.css`, `assets/app.js` — 발표 통합 웹 셸 및 HOME·PPT 뷰어
- `ebook/` — E-BOOK (`index.html`, `pages/p-01.jpg` ~ `p-18.jpg`)
- `motion/` — 90초 모션 리포트 (`index.html`, `README.md`)
- `ppt/` — 발표 슬라이드 PNG(`slides/s-1.png` ~ `s-6.png`), 발표자 노트(`notes.json`), 원본(`presentation.pptx`)
- `report.docx` — 분석 보고서
- `netlify.toml`, `.gitignore`

## 키보드 단축키

| 키 | 동작 |
|---|---|
| `1` ~ `4` | `HOME` / `E-BOOK` / `MOTION EFFECT` / `PRESENTATION` 탭 전환 |
| `F` | 전체화면 전환 |
| `←` / `→` | `E-BOOK` 페이지 넘김 / `PRESENTATION` 슬라이드 이동 |
| `Space` | `MOTION EFFECT` 재생 및 일시정지 |
| `N` | `PRESENTATION` 발표자 노트 표시 및 숨김 |

## 로컬 실행 및 배포

별도 빌드 과정이 없는 정적 HTML 사이트입니다.

- **로컬 확인**: 저장소 루트에서 정적 HTTP 서버 실행 후 브라우저로 접속
- **Netlify 배포**: GitHub 저장소 연동 시 **Build command**는 비워 두고, **Publish directory**를 `.` (저장소 루트)로 설정합니다.
