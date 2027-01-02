import { get } from "./menu";
export function bindHome(home: () => void) {
  const house = get("home");
  let holdFrame = 0;
  function cancelHome() {
    cancelAnimationFrame(holdFrame);
    holdFrame = 0;
    house.style.removeProperty("--angle");
  }
  function holdHome() {
    if (holdFrame) return;
    const startTime = performance.now();
    function fill(now: number) {
      const fraction = (now - startTime) / 1200;
      house.style.setProperty("--angle", fraction * 360 + "deg");
      if (fraction >= 1) home();
      else holdFrame = requestAnimationFrame(fill);
    }
    holdFrame = requestAnimationFrame(fill);
  }
  house.onpointerdown = (e) => {
    house.setPointerCapture(e.pointerId);
    holdHome();
  };
  house.onpointermove = (e) => {
    if (!holdFrame) return;
    const rect = house.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      cancelHome();
  };
  house.onpointerup =
    house.onpointercancel =
    house.onlostpointercapture =
    house.onblur =
      cancelHome;
  house.onkeydown = (e) => {
    if (["Enter", "Space"].includes(e.code)) {
      e.preventDefault();
      e.stopPropagation();
      holdHome();
    }
  };
  house.onkeyup = cancelHome;
  return cancelHome;
}
