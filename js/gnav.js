// メガメニュー開閉制御（UI-NAV-001 準拠）
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".gnav");
  if (!nav) return;
  // パネルを持つ開閉ボタンのみ対象（リンク型のタブは除外）
  const toggles = nav.querySelectorAll("button.gnav__toggle[aria-controls]");

  // 指定ボタンのパネルを開閉する
  function setOpen(btn, open) {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "メニューを閉じる" : "メニューを開く";
    btn.closest(".gnav__item").classList.toggle("is-active", open);
    panel.hidden = !open;
  }

  // すべて閉じる（focusBack=true なら開いていたボタンへフォーカスを戻す）
  function closeAll(focusBack = false) {
    toggles.forEach((btn) => {
      if (btn.getAttribute("aria-expanded") === "true") {
        setOpen(btn, false);
        if (focusBack) btn.focus();
      }
    });
  }

  // タブの開閉ボタン：同時に開くパネルは常に1つ
  toggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const wasOpen = btn.getAttribute("aria-expanded") === "true";
      closeAll();
      if (!wasOpen) setOpen(btn, true);
    });
  });

  // パネル下部の「閉じる」ボタン
  nav.querySelectorAll(".gnav__close").forEach((btn) =>
    btn.addEventListener("click", () => closeAll(true)));

  // Esc キーで閉じる
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll(true);
  });

  // ナビ外をクリックしたら閉じる
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) closeAll();
  });
});
