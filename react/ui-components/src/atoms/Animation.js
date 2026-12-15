import React from "react";
import Lottie from "react-lottie";

const getAriaLabelFromAnimationData = (animationData) => {
  if (animationData && animationData?.nm) {
    if (animationData.nm === "ckeck") {
      return "Error animation";
    } else if (animationData.nm === "48 - Warning") {
      return "Warning animation";
    } else if (animationData.nm === "newScene") {
      return "Caution animation";
    }
    return `${animationData.nm} animation`;
  }
  return "Lottie animation";
};

const Animation = (props) => {
  const defaultOptions = {
    loop: props?.loop,
    autoplay: props?.autoplay,
    animationData: props?.animationData,
    renderer: "svg",
  };
  const inferredAriaLabel = getAriaLabelFromAnimationData(props?.animationData);

  return (
    // The label goes on Lottie's own element (which has a role); an aria-label on this role-less
    // wrapper is not permitted and is ignored by screen readers.
    <div className="digit-animation">
      {/* react-lottie defaults ariaRole to "button", so every animation was announced as a button that
          Enter does nothing on. It is an image; role is the only thing that changes. */}
      <Lottie options={defaultOptions} height={props?.height} width={props?.width} ariaLabel={inferredAriaLabel} ariaRole="img" />
    </div>
  );
};

export default Animation;
