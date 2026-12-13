export const MOTION_STORAGE_KEY = "pp-motion";

/** Runs before React so a saved "reduced" choice, or the OS setting, never flashes an animation. */
export const MOTION_BOOT_SCRIPT = `try{var m=localStorage.getItem("${MOTION_STORAGE_KEY}");if(m==="reduced"||(m!=="full"&&matchMedia("(prefers-reduced-motion: reduce)").matches))document.documentElement.dataset.motion="reduced"}catch(e){}`;
