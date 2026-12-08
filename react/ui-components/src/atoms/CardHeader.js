import React from "react";

const CardHeader = (props) => {
  const variant = props?.variant ? props?.variant : "";
  const className = props?.className ? props?.className : "";
  // A <header> element is an implicit "banner" landmark. Cards render this many times per page and
  // often inside other landmarks, which fails axe's landmark-no-duplicate-banner and
  // landmark-banner-is-top-level checks, so use a neutral element instead.
  return (
    // role / aria-level are forwarded so callers can expose a visual card title as a real heading.
    <div
      className={`digit-card-header ${variant} ${className}`}
      style={props.styles ? props.styles : {}}
      role={props?.role || undefined}
      aria-level={props?.role === "heading" ? props?.["aria-level"] || 2 : undefined}
    >
      {props.children}
    </div>
  );
};

export default CardHeader;
