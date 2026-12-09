/* Day 20 作品集脚本：KPI 动态注入 / 局限说明 / Lightbox / 工具入口槽 */
(function () {
  "use strict";

  // 部署到 Streamlit Cloud 后在此填公网地址；为空时不渲染任何外链按钮。
  const TOOL_URLS = { coord: "", qc: "", kb: "" };

  const fmt = (key, v) => {
    if (key === "pop_wan" || key === "dual_pop_wan") return Number(v).toFixed(1);
    if (key === "grids_active" || key === "grids_total") return Number(v).toLocaleString("en-US");
    if (key.endsWith("_pct")) return Number(v).toFixed(1);
    return String(v);
  };

  async function loadMeta() {
    try {
      const res = await fetch("./data/meta_kpi.json", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const meta = await res.json();
      document.querySelectorAll("[data-kpi]").forEach((el) => {
        const key = el.getAttribute("data-kpi");
        if (meta.kpi && meta.kpi[key] !== undefined) el.textContent = fmt(key, meta.kpi[key]);
        else el.textContent = "—";
      });
      const list = document.getElementById("limits-list");
      if (list && Array.isArray(meta.limits)) {
        list.innerHTML = meta.limits.map((t) => "<li></li>").join("");
        list.querySelectorAll("li").forEach((li, i) => { li.textContent = meta.limits[i]; });
      }
      const anyTool = Object.values(TOOL_URLS).some(Boolean);
      const hint = document.getElementById("tool-hint");
      if (anyTool && hint) {
        hint.innerHTML = "已部署版本：" + Object.entries(TOOL_URLS)
          .filter(([, u]) => u).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener">${k}</a>`).join(" · ");
      }
    } catch (err) {
      console.warn("meta_kpi.json 读取失败，KPI 以占位符显示：", err);
      document.querySelectorAll("[data-kpi]").forEach((el) => { el.textContent = "—"; });
      const list = document.getElementById("limits-list");
      if (list) list.innerHTML = "<li>口径说明读取失败，请检查 ./data/meta_kpi.json 是否可访问。</li>";
    }
  }

  const shots = Array.from(document.querySelectorAll(".shot"));
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  let idx = 0, lastFocus = null;

  function show(i) {
    if (!shots.length) return;
    idx = (i + shots.length) % shots.length;
    const s = shots[idx];
    lbImg.src = s.getAttribute("data-full");
    lbImg.alt = s.getAttribute("data-cap") || "";
    lbCap.textContent = (idx + 1) + " / " + shots.length + "　" + (s.getAttribute("data-cap") || "");
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.classList.add("on");
    document.body.style.overflow = "hidden";
    document.getElementById("lb-close").focus();
  }
  function close() {
    lb.classList.remove("on");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  shots.forEach((s, i) => {
    s.addEventListener("click", () => open(i));
    s.setAttribute("tabindex", "0");
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
  });
  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-prev").addEventListener("click", (e) => { e.stopPropagation(); show(idx - 1); });
  document.getElementById("lb-next").addEventListener("click", (e) => { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });

  loadMeta();
})();
