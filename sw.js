// Service worker — khi go-live đặt tại gốc web: /sw.js (scope "/").
// Chỉ xử lý push + bấm thông báo. KHÔNG cache trang (không đổi hành vi web cũ).
self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    let title = "Mẹo Hay có tin mới";
    let body = "Bấm để xem bài mới nhất.";
    let url = "/chuyen-muc-tin-tuc.html";
    try {
      const r = await fetch("/push-latest.json", { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        if (d.title) title = d.title;
        if (d.body) body = d.body;
        if (typeof d.url === "string" && d.url.startsWith("/")) url = d.url;
      }
    } catch (e) { /* dùng nội dung mặc định */ }
    await self.registration.showNotification(title, {
      body, icon: "/assets/push-icon-192.png", badge: "/assets/push-icon-192.png",
      data: { url }, tag: "meo-hay-tin-moi",
    });
  })());
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if ("focus" in c) { c.navigate(url); return c.focus(); }
    return clients.openWindow(url);
  }));
});
