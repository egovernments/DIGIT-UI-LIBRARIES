import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Hamburger from "./Hamburger";
import { IMAGES} from "../constants/images/images";
import { Colors} from "../constants/colors/colorconstants";

const Header = ({
  img,
  className,
  style,
  theme,
  setImageToLeft,
  onImageClick,
  onLogoClick,
  onHamburgerClick,
  props,
  logo,
  ulb,
  actionFields,
}) => {
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);
  useEffect(() => {
    // Registered once. Setting the same value again doesn't re-render, so no comparison is needed.
    const handleResize = () => setIsMobileView(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getImageUrl = (imageKey) => {
    return IMAGES[imageKey] ;
  };

  // Click handler for the logo / "Powered by DIGIT" images, attached only when the caller passes one.
  // Previously the click always called the handler, which threw an error when none was passed.
  // When there is a handler the image also acts as a button for keyboard users (Tab, then Enter or Space).
  const clickProps = (handler) =>
    typeof handler === "function"
      ? {
          onClick: () => handler(),
          role: "button",
          tabIndex: 0,
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handler();
            }
          },
        }
      : {};

  const digitImg = img || (theme === "dark" ? getImageUrl('DIGIT_DARK') : getImageUrl('DIGIT_LIGHT'));
  const darkThemeColor = Colors.lightTheme.paper.primary;
  const lightThemeColor = Colors.lightTheme.text.primary;

  if (isMobileView) {
    return (
      <div
        className={`digit-topbar ${className || ""} ${theme || ""}`}
        style={style}
      >
        <Hamburger
          className={`digit-topbar-hamburger ${theme || ""} ${
            onHamburgerClick ? "clickable" : ""
          }`}
          handleClick={onHamburgerClick}
          color={theme === "dark" ? darkThemeColor : lightThemeColor}
        />
        <div className="digit-header-img-ulb-wrapper-mobileview">
          <img
            className={`digit-header-img ${onImageClick ? "clickable" : ""}`}
            alt="Powered by DIGIT"
            src={img || digitImg}
            {...clickProps(onImageClick)}
            width={"80px"}
            height={"19px"}
          />
          <div className={`topbar-divider ${theme || ""}`}></div>
          <div className={`digit-topbar-ulb-mobileview ${theme || ""}`}>
            {ulb}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`digit-topbar ${className || ""} ${theme || ""}`}
      style={style}
    >
      {!setImageToLeft && (
        <div className="digit-logo-ulb-wrapper">
          {logo && (
            <div
              className={`digit-topbar-logo ${onLogoClick ? "clickable" : ""}`}
            >
              <img
                className="digit-header-logo-img"
                alt="Logo"
                src={logo}
                {...clickProps(onLogoClick)}
                width={props?.logoWidth || "32px"}
                height={props?.logoHeight || "32px"}
              />
            </div>
          )}
          <div className="digit-topbar-ulb">{ulb}</div>
        </div>
      )}
      {setImageToLeft && (
        <div className="digit-logo-ulb-wrapper">
          <img
            className={`digit-header-img ${onImageClick ? "clickable" : ""}`}
            alt="Powered by DIGIT"
            src={img || digitImg}
            {...clickProps(onImageClick)}
            width={"80px"}
            height={"19px"}
          />
        </div>
      )}
      <div className="digit-header-action-fields">
        {actionFields && (
          <>
            {actionFields.map((field, index) => (
              <div className="individual-action-field" key={index}>
                {field}
              </div>
            ))}
          </>
        )}
        {
          (!setImageToLeft) && (
            <img
              className={`digit-header-img ${onImageClick ? "clickable" : ""}`}
              alt="Powered by DIGIT"
              src={img || digitImg}
              {...clickProps(onImageClick)}
              width={"80px"}
              height={"19px"}
            />
          )
        }
      </div>
    </div>
  );
};
Header.propTypes = {
  img: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
  theme: PropTypes.string,
  setImageToLeft: PropTypes.bool,
  onImageClick: PropTypes.func,
  onLogoClick: PropTypes.func,
  onHamburgerClick: PropTypes.func,
  props: PropTypes.object,
  logo: PropTypes.string,
};
Header.defaultProps = {
  img: undefined,
};
export default Header;
