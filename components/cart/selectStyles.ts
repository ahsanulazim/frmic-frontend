import { StylesConfig } from "react-select";
import { SelectOption } from "./CheckoutPageClient";

export const getSelectStyles = (
  hasError = false,
): StylesConfig<SelectOption, false> => ({
  control: (base, state) => ({
    ...base,
    minHeight: "3rem",
    borderRadius: "9999px",
    paddingLeft: "0.75rem",
    paddingRight: "0.5rem",
    fontSize: "0.875rem",
    backgroundColor: state.isDisabled
      ? "var(--color-base-200, #f3f4f6)"
      : "var(--color-base-100, #ffffff)",
    borderColor: hasError
      ? "var(--color-error, #ef4444)"
      : state.isFocused
        ? "var(--color-brand-primary, #7b1f12)"
        : "color-mix(in oklab, var(--color-base-content, #1f2937) 20%, transparent)",
    boxShadow: "none",
    cursor: state.isDisabled ? "not-allowed" : "pointer",
    opacity: state.isDisabled ? 0.75 : 1,
    "&:hover": {
      borderColor: hasError
        ? "var(--color-error, #ef4444)"
        : state.isFocused
          ? "var(--color-brand-primary, #7b1f12)"
          : "color-mix(in oklab, var(--color-base-content, #1f2937) 35%, transparent)",
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "0 0.25rem",
  }),
  placeholder: (base) => ({
    ...base,
    color:
      "color-mix(in oklab, var(--color-base-content, #1f2937) 45%, transparent)",
  }),
  singleValue: (base, state) => ({
    ...base,
    color: state.isDisabled
      ? "color-mix(in oklab, var(--color-base-content, #1f2937) 70%, transparent)"
      : "var(--color-base-content, #1f2937)",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "1rem",
    overflow: "hidden",
    zIndex: 30,
    boxShadow:
      "0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.875rem",
    cursor: "pointer",
    backgroundColor: state.isSelected
      ? "var(--color-brand-primary, #7b1f12)"
      : state.isFocused
        ? "color-mix(in oklab, var(--color-brand-primary, #7b1f12) 10%, transparent)"
        : "transparent",
    color: state.isSelected ? "#ffffff" : "var(--color-base-content, #1f2937)",
    "&:active": {
      backgroundColor:
        "color-mix(in oklab, var(--color-brand-primary, #7b1f12) 18%, transparent)",
    },
  }),
  indicatorSeparator: () => ({
    display: "none",
  }),
});
