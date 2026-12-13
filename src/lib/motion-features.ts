// Loaded after first paint by LazyMotion, so the animation engine isn't in any page's first load.
// domMax because some lists animate layout (layoutId, LayoutGroup).
export { domMax as default } from "motion/react";
