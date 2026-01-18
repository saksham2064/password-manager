import React from "react";

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between h-12 px-6 text-white bg-purple-800">
      {/* Logo */}
      <div className="text-lg font-bold cursor-pointer">
        MyPass
      </div>

      {/* Navigation Links */}
      <ul className="flex gap-12 text-sm font-medium">
        <li>
          <a href="#" className="transition hover:text-purple-300">
            Home
          </a>
        </li>
        <li>
          <a href="#" className="transition hover:text-purple-300">
            About
          </a>
        </li>
        <li>
          <a href="#" className="transition hover:text-purple-300">
            Contact
          </a>
        </li>
      </ul>

      {/* GitHub Icon */}
      <div className="flex gap-2 p-1 bg-green-400 rounded-md">
        <img
          src="/icons/github.svg"
          alt="GitHub"
          className="w-6 h-6 cursor-pointer hover:opacity-80"
        />
        <h3 className="font-bold">GitHub</h3>
      </div>
    </nav>
  );
};

export default Navbar;
