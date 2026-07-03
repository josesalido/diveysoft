import { useSidebar } from "@/context/SidebarContext";
import React from "react";

const Backdrop: React.FC = () => {
  const { closeMobileSidebar, isMobileOpen } = useSidebar();

  if (!isMobileOpen) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-40 bg-[rgba(15,47,61,0.22)] backdrop-blur-[1.5px] lg:hidden"
      onClick={closeMobileSidebar}
    />
  );
};

export default Backdrop;
