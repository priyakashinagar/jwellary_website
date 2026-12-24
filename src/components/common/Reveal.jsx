import { useInView } from "@/hooks";

/** Fades its children in when scrolled into view. `children` may be a function of `inView`. */
export function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={`reveal${inView ? " is-in" : ""} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
      {...rest}
    >
      {typeof children === "function" ? children(inView) : children}
    </Tag>
  );
}
