# DatePicker
| 항목 | 상태 |
| --- | --- |
| 지금 단계 | 출시 승인 완료 — 패키지 게시 대기 |
| 배포 | 승인 완료 — 패키지 게시 검증 대기 |

소비 앱에서 번역 문자열과 locale을 제공합니다. ISO 날짜 문자열, 토큰 기반 커스텀 팝오버 달력, 키보드·폼 유효성·최소/최대 날짜, 접근 가능한 상태 설명을 지원합니다. 기존 라이트 모드 디자인과 공개 API를 유지합니다. 신규 의존성 없음. 릴리스 후보 버전 0.2.0은 검증 후 승인 필요.

## 검증
- pnpm typecheck, lint, test (6 파일 17/17, 토큰 대비 10), build, storybook:build 완료.
- Storybook 정적 빌드 Chromium/WebKit 320/390/1280px 실제 UI 검사. 날짜 선택, 키보드 포커스, 달력 가로 범위, LA 시간대에서 동일 ISO 문자열 확인.
- 사용자가 검토할 주소: http://127.0.0.1:6006/?path=/story/components-datepicker--bounded (Mac mini).
- 패키지 승인 전 버전 변경·게시·커밋·원격 push 없음. 실제 기기 보조기술 수동 테스트는 미실시.
- 2차 디자인 피드백: 통합 필드 내 우측 아이콘, 입력 클릭 시 팝오버 열린 상태에서 편집, 기존 Select/Dropdown 공통 enter/exit 및 reduced-motion 규칙 재사용. 관련 회귀 테스트 5개 포함 총 18개 통과. 실제 Chromium/WebKit 320/390/1280px 6/6에서 입력 포커스, 월 동기화, Escape 복귀, 날짜 선택 및 애니메이션/reduced-motion 확인.
- 3차 디자인 피드백: 장식 SVG (pointer-events:none, 별도 버튼·탭 없음), 입력 접근성 combobox/expanded, 연·월 제목 및 12년 페이지 선택 모드. 날짜 확정 전 탐색 상태만 갱신. 20/20 테스트, 전체 타입·린트·빌드·스토리북, Chromium/WebKit 320/390/1280px 6/6 통과. 연도 탐색 검토 스토리: http://127.0.0.1:6006/?path=/story/components-datepicker--period-navigation.
- 2026-12-26 사용자 최종 디자인 승인 수신. 승인 범위는 DatePicker npm 0.2.0 출시 및 소비 앱 후속 적용. 소스 PR/패키지 출시는 별도 검증 단계로 진행합니다. 패키지 게시 전 npm 인증 확인 필요.
- 0.2.0 릴리스 후보 tarball 33개 파일 pack/dry-run, 독립 설치 후 타입·Vite 빌드 및 Chromium/WebKit 실제 날짜 선택·토큰 스타일 검증 통과.
