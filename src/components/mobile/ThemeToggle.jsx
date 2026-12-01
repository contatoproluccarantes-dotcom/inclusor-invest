import React, { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      onClick={toggle}
      className="w-9 h-9 rounded-full bg-mInput flex items-center justify-center transition-colors">
      
      {dark ?
      <Sun size={16} className="text-mText" /> :

      <Moon size={16} className="text-[#6c03a5]" />
      }
    </button>);

}