import React from "react";
import PropTypes from "prop-types";

const HeaderComponent = (props) => {
  // Not a <header>: that is an implicit banner landmark and this component is rendered inside
  // page content, producing nested / duplicate banners in accessibility scans.
  // Opt-in: pass headingLevel when the content is a real heading so it is exposed as one. Not
  // automatic, because this component is also used for labels and descriptions, and some callers
  // already wrap a real <h1> inside it (a role here would nest headings).
  const headingProps = props?.headingLevel
    ? { role: "heading", "aria-level": props.headingLevel }
    : {};
  return (
    <div className={`digit-header-content ${props?.className || ""}`} style={props?.styles || {}} {...headingProps}>
      {props.children}
    </div>
  );
};

HeaderComponent.propTypes = {
  className: PropTypes.string,
  styles: PropTypes.object,
  children: PropTypes.node,
  headingLevel: PropTypes.number,
};

export default HeaderComponent;
