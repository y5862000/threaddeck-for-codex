# 다른 Mac에 ThreadDeck 설치하기

> [English](INSTALL.md)

ThreadDeck은 하나의 다국어 Stream Deck 플러그인으로 배포됩니다. 액션 이름, 버튼 설정, 버튼 UI는 Stream Deck 앱 언어에 따라 영어·한국어·러시아어로 자동 표시됩니다. 지원하지 않는 언어는 영어로 표시되며 언어별 빌드를 따로 받을 필요가 없습니다.

## 준비 사항

- macOS 13 이상
- Stream Deck 7.4 이상
- Stream Deck Neo
- 번들 ID가 `com.openai.codex`인 Codex Desktop

Apple Silicon과 Intel Mac이 같은 설치 파일을 사용합니다. 다운로드 무결성을 확인하려는 사용자를 위해
각 릴리스에는 `com.yechan.threaddeck.streamDeckPlugin.sha256`도 함께 올라갑니다.

플러그인은 추천 **ThreadDeck for Codex** Neo 프로파일을 자동으로 설치합니다. 릴리스 빌드는 복구·수동 가져오기·편집 가능한 두 번째 복사본용 `threaddeck-for-codex-neo.streamDeckProfile`도 만들며, 자세한 내용은 [프로파일 안내](PROFILE.ko.md)를 확인하세요.

## 설치

1. [GitHub Releases](https://github.com/y5862000/threaddeck-for-codex/releases)에서 `com.yechan.threaddeck.streamDeckPlugin`을 받습니다.
2. 파일을 두 번 클릭하고 Stream Deck에서 설치를 승인합니다.
3. Stream Deck의 프로필 선택기에서 **ThreadDeck for Codex**를 선택합니다. 현재 프로필을 덮어쓰지 않고 별도로 설치됩니다.
4. **시스템 설정 → 개인정보 보호 및 보안 → 손쉬운 사용**에서 **Stream Deck**을 허용한 뒤 Stream Deck을 완전히 종료하고 다시 엽니다.

   ![macOS 손쉬운 사용 설정에서 Elgato Stream Deck을 허용한 화면](media/macos-accessibility-stream-deck.png)

   최근 macOS에서는 **Elgato Stream Deck.app**으로 표시됩니다. 화면 기록·입력 모니터링·전체 디스크 접근 권한은 필요하지 않습니다. 스위치가 이미 켜져 있는데도 버튼에 권한 경고가 남아 있다면 한 번 껐다 켜고, 메뉴 바 아이콘에서 Stream Deck을 완전히 종료한 뒤 다시 여세요.

5. **Codex → 설정 → 키보드 단축키**에서 다음 폴백 값을 지정하거나 확인합니다. 상시 Micro 렌더러 endpoint가 없어도 Codex를 별도 방식으로 실행하거나 재시작할 필요가 없습니다. 플러그인 시작 시 정확한 실행 중 Codex 프로세스에 전용 명령 소켓을 미리 준비하고, 평소 모니터링과 폴백은 로컬·손쉬운 사용 어댑터를 유지합니다.

| Codex 기능 | 단축키 |
|---|---:|
| 음성 입력 시작 | `Control+Shift+D` (`⌃⇧D`) |
| 현재 프로젝트 안에 새 작업 | `Shift+Command+O` (`⇧⌘O`) |
| 프로젝트 밖 새 작업 | `Option+Command+O` (`⌥⌘O`) |
| 사이드챗 열기 | `Option+Command+S` (`⌥⌘S`) |

6. 마이크 버튼을 누른 채 말한 뒤 놓습니다. 처음에는 Codex가 마이크 권한을 요청할 수 있습니다.

프로파일 메뉴에 **ThreadDeck for Codex**가 이미 있다면 복제본이 필요할 때가 아니면 독립 프로파일을 다시 가져오지 마세요. 예전 **Codex Neo**는 별도의 실험용 복사본이므로 유지되는 추천 프로파일이 정상 작동하는지 확인한 뒤 삭제해도 됩니다.

Micro 연결이 활성화되면 Effort, Fast mode, 사이드챗, 일반 보내기, 새 작업, 누르는 동안 말하기, 기본 작업 슬롯 6개는 Codex 자체 내부 이벤트를 사용합니다. 새 작업은 현재 작업 범위를 따라 같은 프로젝트 안에 생기거나 프로젝트 밖 상태를 유지합니다. 위 단축키는 호환 폴백을 위해 계속 중요합니다. ThreadDeck의 8개 카드 모니터, 대기열, 목표, 원격 작업, Micro 슬롯 밖 전환은 기존 읽기 전용 상태와 검증형 macOS 어댑터를 함께 사용합니다.

화면 기록과 전체 디스크 접근 권한은 필요하지 않습니다. 주간 한도 버튼은 Codex에서 직접 값을 읽으며, [CodexBar](https://github.com/steipete/CodexBar)는 선택적 대체 수단입니다.

## 버튼에 설정 경고가 뜨는 경우

ThreadDeck은 시작할 때와 30초마다 손쉬운 사용 및 키보드 이벤트 권한을 확인합니다. 권한이 없으면 macOS 공식 요청을 띄우고 복구될 때까지 버튼에 짧은 경고를 유지합니다.

이미 건강한 프로세스 소유 렌더러 endpoint가 있으면 재사용합니다. 없으면 플러그인 시작 시 정확한 Codex PID의 명령 전용 루프백 inspector를 잠시 열어 프로세스 메모리에 인증된 권한 `0600` Unix 도메인 소켓을 설치한 뒤 첫 물리 입력 전에 inspector를 닫습니다. 버튼은 이 준비된 소켓을 재사용하므로 입력 순간에 다시 연결하지 않습니다. 다른 프로세스가 초기 준비 포트를 사용 중이거나 실행 중인 Codex가 예상 렌더러를 노출하지 않으면 실패 폐쇄하고, 중복 실행이 안전한 동작만 검증된 폴백으로 넘깁니다. 이 연결 때문에 Codex를 재실행하거나 앞으로 가져오지 않습니다.

소스 체크아웃에서는 `pnpm run doctor`로 상시 Codex 렌더러 브리지가 연결됐는지, 아니면 명령이 짧은 정확한 프로세스 경로를 사용할지 확인할 수 있습니다. doctor 자체는 이 경로를 열지 않고 두 앱을 시작·종료·수정하지 않습니다. 자세한 해결법은 [문제 해결](TROUBLESHOOTING.ko.md)을 확인하세요.

## 업데이트 또는 삭제

- 업데이트는 새 `.streamDeckPlugin` 파일을 기존 설치 위에 설치하면 됩니다.
- 삭제는 Stream Deck 플러그인 목록에서 **ThreadDeck for Codex**를 우클릭하고 **제거**를 선택합니다. Codex 데이터는 수정되지 않습니다.
