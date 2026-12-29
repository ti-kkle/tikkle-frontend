# 스타일 작성 기준

일반 UI는 **Tailwind 유틸리티를 기본**으로 작성합니다. 배치·간격·타이포그래피·반응형·상태 스타일은 해당 JSX에서 확인할 수 있게 둡니다.

- 반복되는 버튼·행·팝업은 `src/components/ui/`의 컴포넌트를 재사용합니다.
- 색상은 `bg-menu-surface`, `text-menu-muted`, `border-menu-border` 같은 의미 기반 유틸리티를 사용합니다.
- 디자인 값과 라이트/다크 매핑은 `../tokens/`에서 관리하고, `app/globals.css`의 `@theme inline`으로 Tailwind에 연결합니다.
- 비표준 크기는 기존 토큰을 참조합니다. 예: `size-(--control-size)`, `text-[length:var(--font-size-13)]`.
- 같은 요소의 같은 속성을 일반 CSS와 Tailwind에 중복 지정하지 않습니다.
- 상태는 `aria-checked:`, `aria-pressed:`, `disabled:`, `dark:` 등으로 표현합니다. 기존 모바일/데스크톱 경계인 600px는 `min-[600px]:`로 유지합니다.

일반 CSS는 만다라트 보드의 컨테이너 크기 계산, 셀 스타일, 워크스페이스 배치, 애니메이션, 브라우저별 네이티브 색상 입력 선택자에 남깁니다. 진입점은 `../workspace.css`입니다.

| 파일 | 남겨 둔 책임 |
| --- | --- |
| `foundation.css` | 워크스페이스와 보드·셀의 기반 스타일 |
| `workspace-layout.css` | 화면 안전 영역과 보드 도구 영역 |
| `editor.css` | 편집창 진입 애니메이션과 보드 셀·하단 영역 |
| `theme-foundation.css` | 워크스페이스·보드의 다크 모드 |
| `responsive.css` | 뷰포트·컨테이너에 따른 보드 크기 계산과 배치 |
| `custom-palettes.css` | 보드의 동적 팔레트 글자색과 네이티브 색상 입력 보정 |

`popover`, `settings-popover`, `export-menu`, `year-picker`는 팝업 위치 계산 훅이 사용하는 DOM 식별자입니다. `input-sheet`는 편집창 내부 버튼의 컨텍스트 스타일에, `settings-row`는 형제 행 구분선에 사용합니다. 식별자가 필요하더라도 시각 스타일은 Tailwind에서 정의합니다.
