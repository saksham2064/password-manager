import React from "react";

const Footer = () => {
  return (
    <footer className="flex items-center justify-center w-full h-12 text-sm text-white bg-purple-900">
      <span>
        © {new Date().getFullYear()} MyPass · Created with{" "}
        <span className="text-red-400">❤️</span> by Saksham
      </span>
    </footer>
  );
};

export default Footer;
