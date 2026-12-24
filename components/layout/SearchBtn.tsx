"use client";
import { useRef, useState } from "react";
import { LuSearch } from "react-icons/lu";
import SearchModal from "./SearchModal";

const SearchBtn = () => {
  const searchRef = useRef<HTMLDialogElement | null>(null);
  const [openSignal, setOpenSignal] = useState(0);

  const handleOpen = () => {
    searchRef.current?.showModal();
    setOpenSignal((prev) => prev + 1);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open search"
        className="btn btn-ghost btn-circle btn-outline"
        onClick={handleOpen}
      >
        <LuSearch className="size-5" />
      </button>
      <SearchModal ref={searchRef} openSignal={openSignal} />
    </>
  );
};

export default SearchBtn;
