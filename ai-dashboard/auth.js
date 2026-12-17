(function () {
  const screen = document.getElementById("authScreen");
  const appShell = document.getElementById("appShell");
  const button = document.getElementById("googleSignIn");
  const status = document.getElementById("authStatus");
  const config = window.TORISHIN_FIREBASE_CONFIG || {};
  const placeholders = ["REPLACE_WITH_FIREBASE_WEB_API_KEY", "REPLACE_WITH_FIREBASE_AUTH_DOMAIN", "REPLACE_WITH_FIREBASE_WEB_APP_ID"];
  const configured = placeholders.every(value => !Object.values(config).includes(value)) &&
    config.apiKey && config.authDomain && config.projectId === "torishin-ace11" && config.appId;

  function setStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", !!isError);
  }

  if (!configured) {
    button.disabled = true;
    setStatus("Chưa cấu hình Firebase Web App. Cần hoàn tất cấu hình trước khi đăng nhập.", true);
    return;
  }
  if (!window.firebase || !firebase.auth) {
    button.disabled = true;
    setStatus("Không tải được Firebase Authentication. Vui lòng tải lại trang.", true);
    return;
  }

  try {
    if (!firebase.apps.length) firebase.initializeApp(config);
    const auth = firebase.auth();
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    auth.onAuthStateChanged(user => {
      if (!user) {
        screen.hidden = false;
        appShell.hidden = true;
        return;
      }
      // Authentication alone does not grant application access.
      // The server-side session/role endpoint must approve every user.
      user.getIdToken().then(idToken => fetch("/api/session", {
        method: "POST",
        headers: { "Authorization": "Bearer " + idToken, "Content-Type": "application/json" },
        body: "{}",
        cache: "no-store"
      })).then(async response => {
        if (!response.ok) throw new Error("SERVER_AUTH_NOT_READY");
        const session = await response.json();
        if (!session || !session.allowed || !["admin", "manager"].includes(session.role)) throw new Error("ACCESS_DENIED");
        screen.hidden = true;
        appShell.hidden = false;
        const userLabel = document.querySelector("#userChip span:nth-child(2)");
        const avatar = document.querySelector("#userChip .avatar");
        if (userLabel) userLabel.innerHTML = (session.displayName || user.email) + "<small>" + String(session.role).toUpperCase() + "</small>";
        if (avatar) avatar.textContent = (session.displayName || user.email || "U").slice(0, 2).toUpperCase();
        window.TORISHIN_SESSION = { role: session.role, email: user.email };
        if (session.role !== "admin") document.querySelectorAll('[data-page="team"], [data-page="settings"]').forEach(el => el.hidden = true);
        document.getElementById("userChip")?.addEventListener("click", async () => { await auth.signOut(); window.location.reload(); });
      }).catch(async error => {
        await auth.signOut();
        screen.hidden = false;
        appShell.hidden = true;
        setStatus(error.message === "ACCESS_DENIED"
          ? "Tài khoản chưa được Admin cấp quyền truy cập."
          : "Đăng nhập Google đã xác thực, nhưng máy chủ phân quyền chưa sẵn sàng. Hệ thống đã từ chối truy cập.", true);
      });
    });

    button.disabled = false;
    setStatus("Sử dụng tài khoản Google được Admin cấp quyền.");
    button.addEventListener("click", async () => {
      button.disabled = true;
      setStatus("Đang chuyển đến Google để xác thực…");
      try {
        await auth.signInWithPopup(provider);
      } catch (error) {
        setStatus(error && error.code === "auth/popup-closed-by-user"
          ? "Bạn đã đóng cửa sổ đăng nhập."
          : "Không thể đăng nhập Google: " + (error.code || "lỗi không xác định"), true);
      } finally {
        button.disabled = false;
      }
    });
  } catch (_) {
    button.disabled = true;
    setStatus("Không thể khởi tạo Firebase Authentication. Kiểm tra cấu hình dự án.", true);
  }
})();
