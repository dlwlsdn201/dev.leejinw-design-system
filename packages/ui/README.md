# @dev.leejinw/ui

React 19용 기본 UI 컴포넌트입니다. 앱의 라우터, 폼 라이브러리, 상태 관리에 의존하지 않습니다.

## 설치

```sh
pnpm add @dev.leejinw/ui
```

React 19와 React DOM 19를 사용하는 앱에서 설치합니다. 앱의 진입점 또는 루트 레이아웃에서 스타일을 한 번 불러오세요.

```tsx
import '@dev.leejinw/ui/styles.css';
import '@dev.leejinw/ui/fonts.css';
import { Button, TextField } from '@dev.leejinw/ui';

export const Example = () => (
  <form>
    <TextField label="프로젝트 이름" name="projectName" required />
    <Button type="submit">저장</Button>
  </form>
);
```

`styles.css`는 토큰과 컴포넌트 스타일을 포함합니다. `fonts.css`는 별도 Pretendard 파일을 참조하므로 필요할 때만 가져옵니다. 앱의 i18n 라이브러리와 번역 리소스는 소비 앱이 소유합니다.

| 컴포넌트 | 목적 | 주의 |
| --- | --- | --- |
| Button | 동작 실행 | 이동에는 Link 사용. 로딩 중 중복 동작 방지 |
| Link | 이동 | 새 창은 `isExternal`로 표시 |
| TextField | 짧은 입력 | 보이는 label 필수, hint/error 연결 |
| Textarea | 긴 입력 | 세로 크기 조절 가능 |
| Checkbox | 독립 선택 | mixed 상태 지원 |
| Badge | 짧은 상태 | 상호작용 요소로 쓰지 않음 |

키보드 포커스는 `:focus-visible` 외곽선으로 표시합니다. `aria-describedby`, `aria-invalid`, `aria-busy` 등 상태 속성은 컴포넌트가 제공합니다. 실제 문구와 검증 규칙은 소비 앱이 결정합니다.

## 1차 확장

기존 6종에 Select, RadioGroup, Switch, Dialog, AlertDialog, DropdownMenu, Popover, Tooltip, Tabs, Alert, Toast, Skeleton, Spinner를 추가했습니다. 한영 문구는 소비 앱에서 전달합니다.

API·조합 예시·접근성 계약: [컴포넌트 확장 가이드](https://github.com/dlwlsdn201/dev.leejinw-design-system/blob/main/docs/COMPONENT_EXPANSION.md). 설치 후 `@dev.leejinw/ui/styles.css`를 명시적으로 불러오세요.

### DatePicker (0.2.0)

`DatePicker`는 토큰을 적용한 달력 팝오버와 직접 입력을 제공하는 날짜 전용 필드입니다. 앱에서 번역 문구를 공급하고 `locale`로 달력 언어를 지정합니다. 값·최소/최대일은 `YYYY-MM-DD` 문자열로 다루며 시간대 변환이 없습니다.

```tsx
<DatePicker
  label="희망 날짜"
  name="preferredDate"
  locale="ko-KR"
  min="2027-01-01"
  required
  labels={{
    openCalendar: '달력 열기',
    previousMonth: '이전 달',
    nextMonth: '다음 달',
    invalidDate: '올바른 YYYY-MM-DD 날짜를 입력하세요.',
    outOfRange: '선택 가능한 날짜 범위를 확인하세요.',
  }}
/>
```

`defaultValue` 또는 `value` + `onValueChange`를 사용하세요. 직접 입력 중 콜백에 임시 문자열이 전달될 수 있으므로 서버에서도 날짜 형식과 범위를 검증해야 합니다. 선택 가능한 날짜는 네이티브 폼 유효성 검사에 반영됩니다. 입력 필드를 클릭하면 달력이 열리고 그대로 타이핑할 수 있습니다. 달력 아이콘은 클릭 영역 전체가 입력 필드인 장식 아이콘으로 표시합니다. 입력 중 ArrowDown으로 날짜 탐색을 시작합니다. 달력의 연도와 월 제목을 각각 눌러 탐색 범위를 이동하며, 날짜를 최종 선택하기 전까지 입력값은 변경되지 않습니다. 달력에서 방향키, Home/End, PageUp/PageDown(Shift로 연도 이동), Enter/Space로 날짜를 탐색·선택하고 Escape로 닫을 수 있습니다. `hint`, `error`, `disabled`, `readOnly`, `required`를 지원합니다.
