# tikkle

올해의 목표를 만다라트로 계획하고 기록하는 웹 앱입니다.

## 주요 기능

- 연도별 만다라트 작성 및 달성 상태 관리
- 모바일·태블릿·데스크톱 반응형 화면
- 한국어·영어, 라이트·다크 모드, 색상 테마
- PNG 이미지 저장 및 읽기 전용 링크 공유
- JSON 백업 내보내기·가져오기

## 기술 스택

Next.js App Router, React, TypeScript, Tailwind CSS, next-intl

## 로컬 실행

Node.js 26.x와 npm을 사용합니다.

```sh
nvm install
nvm use
npm ci
npm run dev
```

개발 서버: <http://127.0.0.1:5173/>

현재는 별도 서버나 환경 변수 설정이 필요하지 않습니다.

## 검사 및 빌드

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

프로덕션 빌드를 로컬에서 실행하려면 `npm start`를 사용합니다.

## 데이터 저장 및 공유

데이터는 사용하는 브라우저의 로컬 저장소에 보관됩니다. 계정 동기화와 서버 백업은 지원하지 않습니다. 다른 주소·브라우저·기기로 옮길 때는 JSON 백업을 내보낸 뒤 새 환경에서 가져오세요.

공유 링크에는 생성 시점의 한 연도 내용이 포함됩니다. 공유받은 화면은 읽기 전용이며, 이미 전달한 링크는 회수할 수 없습니다.
