// Small DOM confetti burst, no dependency. Rendered in a manual popover so it sits above an open modal <dialog>.
export function confetti(from?: Element | null) {
  if (typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const brand = getComputedStyle(from ?? document.body).getPropertyValue("--ds-brand").trim() || "#b88f4d";
  const colors = [brand, "#f6f3e8", "#e07a5f", "#81b29a", "#f2cc8f"];
  const r = from?.getBoundingClientRect();
  const x = r && r.width ? r.left + r.width / 2 : innerWidth / 2;
  const y = r && r.height ? r.top + r.height / 2 : innerHeight / 2;

  const layer = document.createElement("div");
  layer.style.cssText = "position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;pointer-events:none;overflow:hidden;z-index:2147483647";
  document.body.append(layer);
  if ("showPopover" in layer) {
    layer.popover = "manual";
    layer.showPopover();
  }

  for (let i = 0; i < 70; i++) {
    const p = document.createElement("i");
    const w = 6 + Math.random() * 6;
    p.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w * 0.45}px;background:${colors[i % colors.length]};border-radius:1px`;
    layer.append(p);
    const dx = (Math.random() - 0.5) * 420;
    const dy = -(160 + Math.random() * 260);
    const rot = (Math.random() - 0.5) * 900;
    p.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx * 1.3}px,${dy + 520}px) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: 1300 + Math.random() * 700, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" },
    );
  }
  setTimeout(() => layer.remove(), 2200);
}
