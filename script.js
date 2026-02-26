import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  set,
  remove,
  update,
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-database.js";

// Firebase 설정 (Realtime Database용 databaseURL 필요)
const firebaseConfig = {
  apiKey: "AIzaSyAf39zoMYHTHm0v24RKVxyG9Z0V4R-PAQU",
  authDomain: "kwangje-to-do-backend.firebaseapp.com",
  projectId: "kwangje-to-do-backend",
  storageBucket: "kwangje-to-do-backend.firebasestorage.app",
  messagingSenderId: "510679661202",
  appId: "1:510679661202:web:c6bb0633eb1a550091c44b",
  databaseURL: "https://kwangje-to-do-backend-default-rtdb.firebaseio.com/",
};

// Firebase 초기화 + Realtime Database
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyText = document.getElementById("empty-text");
const countBadge = document.getElementById("count-badge");

if (!form || !input || !list || !emptyText || !countBadge) {
  console.error("할일 앱: 필요한 HTML 요소를 찾을 수 없습니다.");
  if (typeof alert === "function") alert("페이지 구조를 확인해 주세요. 로컬 서버(http://localhost)로 실행 중인지 확인하세요.");
} else {
  initApp();
}

function updateCount() {
  const count = list.children.length;
  countBadge.textContent = count + "개";
  emptyText.style.display = count === 0 ? "block" : "none";
}

function createTodoItem(text, id) {
  const li = document.createElement("li");
  li.dataset.id = id;

  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = text;

  const actions = document.createElement("div");
  actions.className = "actions";

  const editBtn = document.createElement("button");
  editBtn.className = "btn-edit";
  editBtn.type = "button";
  editBtn.textContent = "수정";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "btn-delete";
  deleteBtn.type = "button";
  deleteBtn.textContent = "삭제";

  editBtn.addEventListener("click", async () => {
    const current = span.textContent;
    const updated = prompt("할 일을 수정하세요:", current);
    if (updated === null) return;
    const trimmed = updated.trim();
    if (trimmed === "") {
      alert("내용을 비워둘 수 없습니다.");
      return;
    }
    try {
      await update(ref(db, `todos/${id}`), { text: trimmed });
    } catch (err) {
      console.error(err);
      alert("수정에 실패했습니다.");
    }
  });

  deleteBtn.addEventListener("click", async () => {
    if (!confirm("이 할 일을 삭제하시겠습니까?")) return;
    try {
      await remove(ref(db, `todos/${id}`));
    } catch (err) {
      console.error(err);
      alert("삭제에 실패했습니다.");
    }
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(span);
  li.appendChild(actions);

  return li;
}

function initApp() {
  // Realtime Database 실시간 동기화 (추가/수정/삭제 시 자동 반영)
  onValue(todosRef, (snapshot) => {
  list.innerHTML = "";
  const data = snapshot.val();
  if (!data || typeof data !== "object") {
    updateCount();
    return;
  }
  const entries = Object.entries(data);
  entries.sort((a, b) => (a[1].createdAt ?? 0) - (b[1].createdAt ?? 0));
  entries.forEach(([id, item]) => {
    const text = item && item.text != null ? String(item.text) : "";
    if (!text) return;
    const el = createTodoItem(text, id);
    list.appendChild(el);
  });
  updateCount();
  });

  // 할일 추가 (Realtime Database에 저장)
  form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const value = input.value.trim();
  if (!value) {
    alert("할 일을 입력해 주세요.");
    return;
  }
  try {
    const newRef = push(todosRef);
    await set(newRef, {
      text: value,
      createdAt: Date.now(),
    });
    input.value = "";
    input.focus();
    console.log("할 일이 Firebase에 등록되었습니다:", value);
  } catch (err) {
    console.error("Firebase 추가 실패:", err);
    const msg = err?.message || String(err);
    const hint =
      msg.includes("permission") || msg.includes("Permission") || msg.includes("PERMISSION_DENIED")
        ? "\n\n→ Firebase 콘솔에서 Realtime Database → 규칙(Rules)에서 'todos' 경로에 쓰기 허용이 필요합니다."
        : "\n\n→ Firebase 콘솔에서 Realtime Database가 생성되어 있는지, 규칙(Rules)을 확인하세요.";
    alert("추가에 실패했습니다." + hint + "\n\n상세: " + msg);
  }
  });

  updateCount();
}
