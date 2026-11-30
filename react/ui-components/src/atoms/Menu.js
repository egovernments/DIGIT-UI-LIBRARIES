import React, { useState} from "react";
import PropTypes from "prop-types";
import TextInput from "./TextInput";
import { useTranslation } from "react-i18next";
import { Colors} from "../constants/colors/colorconstants";
import { iconRender } from "../utils/iconRender";

const Menu = (props) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [optionIndex, setOptionIndex] = useState(-1);
  const { t } = useTranslation();

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // The filtered list changes, so a highlight index from the old list would point at the wrong option.
    setOptionIndex(-1);
  };

  // React 19 ignores defaultProps on function components, so options/onSelect can arrive undefined.
  const searchFilteredOptions = (props?.options || []).filter((option) =>
    option?.[props?.optionsKey]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSelect = (val) => {
    props?.onSelect?.(val);
    props?.setDropdownStatus?.(false);
  };

  const handleMouseDown = (index) => {
    setOptionIndex(index); 
  };


  const secondaryIconColor = Colors.lightTheme.generic.inputBorder;
  const primaryIconColor = Colors.lightTheme.paper.primary;

  const IconRender = (iconReq, isActive) => {
    const iconFill = isActive ? primaryIconColor : secondaryIconColor;
    return iconRender(
      iconReq,
      iconFill,
      "1.25rem",
      "1.25rem",
      ""
    );
  };


  return (
    <div
      className={`header-dropdown-menu ${
        props?.footerdropdown ? "footer-dropdown" : ""
      } ${props?.showBottom ? "showBottom" : ""} ${props?.className || ""}`}
      ref={props?.ref}
      style={props?.style}
    >
      {props?.isSearchable && (
        <div className="header-dropdown-search-container">
          <TextInput
            type="search"
            className="header-dropdown-search"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search"
            autoFocus={true}
          ></TextInput>
        </div>
      )}
      <div
        className="header-dropdown-options"
        id="header-dropdown-unique"
        // A listbox may only contain options. The outer menu also holds the search box, so the
        // listbox role goes here, on the container of the options.
        role="listbox"
        // A listbox needs a name. Use the caller's label, or a generic "Options".
        aria-label={props?.ariaLabel || t("CS_COMMON_OPTIONS")}
        // No aria-activedescendant: it only works on the focused element, and this container is never
        // focused (each option takes focus itself). It also pointed at "option-N" ids, which repeat when
        // two menus are on the page.
      >
        {searchFilteredOptions.length !== 0 ? (
          searchFilteredOptions.map((option, index) => (
            <div
              key={index}
              id={`option-${index}`}
              role="option"
              aria-selected={index === optionIndex}
              tabIndex={0}
              className={`header-dropdown-option ${
                index === optionIndex ? "activeIndex" : ""
              } ${index === optionIndex ? "keyChange" : ""}`}
              onClick={(e) => {e.stopPropagation(); onSelect(option);}}
              // Options can be reached with Tab, so Enter and Space select them, same as a click.
              // preventDefault stops Space from scrolling the page.
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelect(option);
                }
              }}
              onMouseDown={() => handleMouseDown(index)}
            >
              {IconRender(option?.icon, index === optionIndex)}
              {t(option[props?.optionsKey])}
            </div>
          ))
        ) : (
          // A listbox must contain options, so "no results" is shown as a disabled option
          // (same as Dropdown and MultiSelectDropdown).
          <div className="header-dropdown-nooption" role="option" aria-selected="false" aria-disabled="true">
            {t("NO_RESULTS_FOUND")}
          </div>
        )}
      </div>
    </div>
  );
};

Menu.propTypes = {
  options: PropTypes.array,
  showBottom: PropTypes.bool,
  isSearchable: PropTypes.bool,
  style: PropTypes.object,
  optionsKey: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired,
  setDropdownStatus: PropTypes.func,
  dropdownStatus: PropTypes.bool,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
  footerdropdown: PropTypes.bool,
};

Menu.defaultProps = {
  options: [],
  onSelect: () => {},
};

export default Menu;
