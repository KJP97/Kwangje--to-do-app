# Kwangje 할일 앱

Firebase Realtime Database를 사용하는 할일 앱 (HTML, CSS, JavaScript)

## 로컬 실행

```bash
cd "/Users/kwangjepark/Desktop/vibe-coding/todo-firebase"
python3 -m http.server 8080
```

브라우저에서 **http://localhost:8080** 접속

## 배포 (GitHub Pages)

1. GitHub 저장소 **Settings** → **Pages**
2. **Source**: Deploy from a branch
3. **Branch**: `main` / **Folder**: `/ (root)` → Save
4. 몇 분 후 배포 완료 → **https://kjp97.github.io/Kwangje--to-do-app/** 에서 확인

## Firebase

- Realtime Database 규칙은 `firebase-database-rules.json` 참고
