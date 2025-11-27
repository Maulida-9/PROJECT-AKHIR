import React from "react";

const Toast = ({ message, type = "success" }) => {
  if (!message) return null;

  const base =
    "fixed z-50 bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-full shadow-lg text-sm flex items-center gap-2 transition-all";
  const variant =
    type === "error"
      ? "bg-red-600 text-white"
      : "bg-black text-white";

  return (
    <div className={`${base} ${variant}`}>
      <span className="text-lg">
        {type === "error" ? "⚠" : "✔"}
      </span>
      <span>{message}</span>
    </div>
  );
};

export default Toast;
