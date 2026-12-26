import type { StylesConfig } from "react-select";
import type { DistrictOption } from "./types";

export const districtSelectStyles: StylesConfig<DistrictOption, true> = {
  control: (base, state) => ({
    ...base,
    minHeight: "2.5rem",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    backgroundColor: "var(--color-base-100)",
    color: "var(--color-base-content)",
    borderColor: state.isFocused
      ? "var(--color-brand-primary, #7b1f12)"
      : "color-mix(in oklab, var(--color-base-content) 20%, transparent)",
    boxShadow: "none",
    cursor: "pointer",
    "&:hover": {
      borderColor: state.isFocused
        ? "var(--color-brand-primary, #7b1f12)"
        : "color-mix(in oklab, var(--color-base-content) 35%, transparent)",
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "0.25rem 0.5rem",
    gap: "0.25rem",
  }),
  input: (base) => ({
    ...base,
    color: "var(--color-base-content)",
  }),
  placeholder: (base) => ({
    ...base,
    color: "color-mix(in oklab, var(--color-base-content) 50%, transparent)",
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "var(--color-base-200)",
    borderRadius: "0.375rem",
    border:
      "1px solid color-mix(in oklab, var(--color-base-content) 15%, transparent)",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "var(--color-base-content)",
    fontSize: "0.75rem",
    padding: "0.125rem 0.375rem",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "color-mix(in oklab, var(--color-base-content) 65%, transparent)",
    borderRadius: "0 0.375rem 0.375rem 0",
    "&:hover": {
      backgroundColor: "var(--color-error, #ef4444)",
      color: "#ffffff",
    },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "color-mix(in oklab, var(--color-base-content) 60%, transparent)",
    "&:hover": {
      color: "var(--color-base-content)",
    },
  }),
  dropdownIndicator: (base) => ({
    ...base,
    color: "color-mix(in oklab, var(--color-base-content) 60%, transparent)",
    "&:hover": {
      color: "var(--color-base-content)",
    },
  }),
  indicatorSeparator: (base) => ({
    ...base,
    backgroundColor:
      "color-mix(in oklab, var(--color-base-content) 15%, transparent)",
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "var(--color-base-100)",
    border:
      "1px solid color-mix(in oklab, var(--color-base-content) 15%, transparent)",
    borderRadius: "0.75rem",
    overflow: "hidden",
    zIndex: 50,
    boxShadow:
      "0 10px 25px -5px rgb(0 0 0 / 0.25), 0 8px 10px -6px rgb(0 0 0 / 0.15)",
  }),
  menuList: (base) => ({
    ...base,
    backgroundColor: "var(--color-base-100)",
    padding: "0.25rem",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.875rem",
    borderRadius: "0.375rem",
    cursor: state.isDisabled ? "not-allowed" : "pointer",
    backgroundColor: state.isSelected
      ? "var(--color-brand-primary, #7b1f12)"
      : state.isFocused && !state.isDisabled
        ? "var(--color-base-200)"
        : "transparent",
    color: state.isDisabled
      ? "color-mix(in oklab, var(--color-base-content) 35%, transparent)"
      : state.isSelected
        ? "#ffffff"
        : "var(--color-base-content)",
    "&:active": {
      backgroundColor: state.isDisabled
        ? "transparent"
        : "color-mix(in oklab, var(--color-brand-primary, #7b1f12) 20%, transparent)",
    },
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: "color-mix(in oklab, var(--color-base-content) 60%, transparent)",
  }),
};
