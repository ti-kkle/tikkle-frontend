# 공통 UI

화면별 컴포넌트는 데이터와 동작을 담당하고, 반복되는 버튼·메뉴·팝업 구조는 이 폴더에서 가져옵니다.

| 컴포넌트 | 용도 |
| --- | --- |
| `Button` | primary / secondary / danger / text / icon / plain 버튼. 기본 type은 button이며 ref와 네이티브 속성을 전달합니다. |
| `ConfirmDialog` | 취소·확인·선택적 백업 링크가 있는 확인창. 최초 포커스는 취소 버튼입니다. |
| `MenuRow` | 설정/액션 메뉴의 아이콘·제목·설명·우측 값·이동 표시. 설명도 같은 클릭 영역에 포함됩니다. |
| `SelectionOption` | 언어·화면 모드·팔레트·공개 범위의 체크 또는 라디오 선택 행. |
| `PopupHeader` | 제목·닫기 및 선택적 뒤로가기 묶음. 광학 정렬과 터치 영역은 컴포넌트의 Tailwind 유틸리티로 관리합니다. |
| `Popover` | 연도·설정·공유의 비모달 팝업 외곽과 접근 가능한 이름. |
| `Modal` | 포털, 배경 스크롤 잠금, 화면 높이 대응, 포커스 제한·복구, Escape 닫기. |
| `ArrowButton`, `Icon`, `Toast` | 이동 버튼, 아이콘, 하단 알림. |

기능 컴포넌트에서 버튼 모양이나 확인창 뼈대를 다시 작성하지 않습니다. 화면별 className은 배치·크기 조정에만 사용하고, 색상과 간격은 디자인 토큰을 참조합니다.

공통 컴포넌트의 시각 스타일은 Tailwind 유틸리티로 정의합니다. 색상은 `bg-menu-surface`, `text-menu-text`처럼 의미 기반 토큰을 사용하고, 다크 모드 매핑은 `styles/tokens/themes.css`에서 관리합니다. `NavigationGroup`, `NavigationValue`는 연도·섹터·편집창 이동 컨트롤의 공통 크기와 정렬을 담당합니다.

목표 그리드의 셀은 전용 상호작용과 81칸 렌더링을 담당하므로 `GoalGrid` 내부에 유지합니다. 보드의 컨테이너 크기 계산과 특수 레이아웃은 일반 CSS에 남깁니다. 상세 기준은 `styles/components/README.md`를 참고합니다.
