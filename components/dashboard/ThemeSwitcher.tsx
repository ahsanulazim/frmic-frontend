"use client";

import { useTheme } from "@/context/ThemeProvider";
import { LuMoon, LuSun } from "react-icons/lu";

const ThemeSwitcher = () => {
  const { isDark, setIsDark } = useTheme();

  const setTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    localStorage.setItem("isDark", JSON.stringify(newIsDark));
  };

  return (
    <label className="swap swap-rotate">
      {/* this hidden checkbox controls the state */}
      <input
        type="checkbox"
        className="theme-controller"
        value="synthwave"
        checked={!!isDark}
        onChange={setTheme}
      />

      {/* sun icon */}
      <LuSun className="swap-off size-5" />

      {/* moon icon */}
      <LuMoon className="swap-on size-5" />
    </label>
  );
};

export default ThemeSwitcher;
