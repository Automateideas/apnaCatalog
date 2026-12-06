import { cx } from "@/lib/utils";

/**
 * What the product does, shown as the thing itself: a business's catalog on a phone, and the
 * order it sends on WhatsApp. An illustration (aria-hidden), so its sample content is fixed.
 */
// Fixed colours on purpose: it pictures a real (light) catalog, so it looks the same in dark mode,
// and the .dark .bg-white / .bg-ink overrides in globals.css must not repaint it.
export function HeroPhone() {
  const items: [string, string, string][] = [
    ["Kaju katli, 500 g", "₹520", "bg-tag-soft"],
    ["Motichoor laddoo", "₹360", "bg-amber-50"],
    ["Soan papdi", "₹180", "bg-[#f3f4f7]"],
    ["Gift box, 1 kg", "₹950", "bg-tag-soft"],
  ];
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex w-full max-w-md justify-center pb-6"
    >
      {/* The phone and its order card float together, gently. On wide screens the phone is turned a
          little in 3D and straightens on hover. All motion stops for visitors who ask for less. */}
      <div className="group/phone relative motion-safe:animate-[hero-float_7s_ease-in-out_infinite]">
        <div className="relative w-75 rounded-[50px] bg-linear-to-br from-[#3a3d4c] via-[#1b1d29] to-[#0d0e14] p-2.75 shadow-[0_40px_80px_rgb(27_29_41/0.25),inset_0_0_0_1.5px_rgb(255_255_255/0.14),inset_0_2px_3px_rgb(255_255_255/0.12)] motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:lg:transform-[perspective(1400px)_rotateY(-10deg)_rotateX(4deg)] motion-safe:lg:group-hover/phone:transform-[perspective(1400px)_rotateY(0deg)_rotateX(0deg)]">
          {/* Side buttons: action and volume on the left, power on the right. */}
          <span className="absolute top-26 -left-0.75 h-7 w-0.75 rounded-l-sm bg-[#2a2d3a]" />
          <span className="absolute top-37.5 -left-0.75 h-12 w-0.75 rounded-l-sm bg-[#2a2d3a]" />
          <span className="absolute top-52.5 -left-0.75 h-12 w-0.75 rounded-l-sm bg-[#2a2d3a]" />
          <span className="absolute top-42.5 -right-0.75 h-18 w-0.75 rounded-r-sm bg-[#2a2d3a]" />
          <div className="relative h-145 overflow-hidden rounded-[40px] bg-cream text-[#1b1d29] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.35)]">
            {/* Dynamic island */}
            <span className="absolute top-2.5 left-1/2 z-10 h-6.5 w-23 -translate-x-1/2 rounded-full bg-black" />
            {/* Status bar */}
            <div className="flex h-11 items-center justify-between px-7 pt-1 text-[13px] font-semibold">
              <span>9:41</span>
              <span className="flex items-center gap-1.5">
                <span className="flex items-end gap-0.5">
                  <span className="h-1 w-0.75 rounded-[1px] bg-[#1b1d29]" />
                  <span className="h-1.5 w-0.75 rounded-[1px] bg-[#1b1d29]" />
                  <span className="h-2 w-0.75 rounded-[1px] bg-[#1b1d29]" />
                  <span className="h-2.5 w-0.75 rounded-[1px] bg-[#1b1d29]" />
                </span>
                <svg
                  viewBox="0 0 16 12"
                  className="h-2.75 w-3.75"
                  fill="none"
                  stroke="#1b1d29"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                >
                  <path d="M1.3 4.6a9.5 9.5 0 0 1 13.4 0" />
                  <path d="M4.1 7.4a5.5 5.5 0 0 1 7.8 0" />
                  <circle
                    cx="8"
                    cy="10.2"
                    r="1.3"
                    fill="#1b1d29"
                    stroke="none"
                  />
                </svg>
                <span className="flex items-center gap-px">
                  <span className="flex h-2.75 w-5.5 items-center rounded-[3.5px] border border-[#1b1d29]/45 p-[1.5px]">
                    <span className="h-full w-[75%] rounded-[1.5px] bg-[#1b1d29]" />
                  </span>
                  <span className="h-1 w-[1.5px] rounded-r-sm bg-[#1b1d29]/45" />
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2.5 px-4 pt-2 pb-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-tag-soft font-extrabold text-[#b35f00]">
                S
              </span>
              <span className="leading-tight">
                <span className="block text-[15px] font-bold">
                  Shree Balaji Sweets
                </span>
                <span className="text-xs text-[#5b6072]">
                  Vaishali, open till 10 pm
                </span>
              </span>
            </div>
            <div className="flex gap-1.5 px-4 text-xs font-semibold">
              <span className="rounded-full bg-[#1b1d29] px-2.5 py-1 text-white">
                Mithai
              </span>
              <span className="rounded-full bg-[#f3f4f7] px-2.5 py-1">
                Namkeen
              </span>
              <span className="rounded-full bg-[#f3f4f7] px-2.5 py-1">
                Gift boxes
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 px-4 py-3.5">
              {items.map(([name, price, bg]) => (
                <div key={name}>
                  <div className={cx("aspect-square rounded-2xl", bg)} />
                  <p className="mt-1.5 text-[13px] leading-tight font-semibold">
                    {name}
                  </p>
                  <p className="text-sm font-extrabold">{price}</p>
                </div>
              ))}
            </div>
            <div className="mx-4 mt-1 flex justify-between rounded-full bg-whatsapp px-3.5 py-2.5 text-[13px] font-bold text-white">
              <span>2 items, ₹880</span>
              <span>Order on WhatsApp</span>
            </div>
            {/* Home indicator */}
            <span className="absolute bottom-2 left-1/2 h-1.25 w-28 -translate-x-1/2 rounded-full bg-[#1b1d29]" />
          </div>
        </div>
        {/* The order arriving: on phones it overlaps the lower right of the screen, on wide screens it
          sits out to the left. Inside the floating wrapper, so it moves with the phone. */}
        <div className="absolute -right-2 bottom-28 z-10 w-48 rounded-2xl bg-cream p-3 text-xs leading-snug text-[#1b1d29] shadow-[0_0_0_1px_var(--border),0_18px_40px_rgb(27_29_41/0.14)] lg:top-56 lg:right-auto lg:bottom-auto lg:-left-24 lg:w-56 lg:p-3.5 lg:text-sm">
          <p className="flex items-center gap-1.5 font-bold">
            <span className="size-2 rounded-full bg-whatsapp" />
            New order on WhatsApp
          </p>
          <p className="mt-1.5 text-[#5b6072]">
            Kaju katli ×1, Motichoor laddoo ×1
          </p>
          <p className="mt-1 text-sm font-extrabold lg:text-base">₹880</p>
        </div>
      </div>
    </div>
  );
}
