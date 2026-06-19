import { motion } from "framer-motion";

export default function GlassCard({ children, className = "", hover = false, as: Component = "div", ...rest }) {
  const Comp = hover ? motion.div : Component;
  const hoverProps = hover
    ? {
        whileHover: { y: -3, boxShadow: "0 12px 40px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)" },
        transition: { duration: 0.25, ease: "easeOut" },
      }
    : {};

  return (
    <Comp
      className={`glass-panel rounded-2xl shadow-glass ${className}`}
      {...hoverProps}
      {...rest}
    >
      {children}
    </Comp>
  );
}
