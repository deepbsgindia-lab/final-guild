import React, { useEffect, useRef, useState } from "react";
import image from "../assets/bsgbrandinglogoshort.png";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiLogOut,
  FiUser,
  FiMenu,
  FiX,
  FiChevronDown,
  FiEdit,
} from "react-icons/fi";
import { session, userApi, adminApi, getUploadUrl } from "../api/api";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";

const NAV_LINKS = [
  { label: "Register Here", href: "/register" },
  { label: "Login", href: "/login" },
];

const USER_PAGES = ["user-dashboard", "admin-dashboard", "form"];

const Navbar = ({ title = "" }) => {
  const [currentPage, setCurrentPage] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const currLocation = useLocation();
  const navigate = useNavigate();

  const user = session.getUser();
  const isLoggedIn = session.isLoggedIn();

  // Fetch full details for the profile section (choose userApi or adminApi)
  const { data: meData } = useQuery({
    queryKey: ["profileMe", user?.role],
    queryFn: () => (["admin", "superadmin"].includes(user?.role) ? adminApi.getMe() : userApi.getMe()),
    enabled: isLoggedIn && !!user?.role,
  });

  const detail = meData?.detail;
  const photoUrl = detail?.photo_path ? getUploadUrl(detail.photo_path) : null;
  const displayName = detail?.name || meData?.user?.name || user?.email?.split("@")[0] || "User";
  const section = detail?.section || user?.section || "Member";

  useEffect(() => {
    setCurrentPage(currLocation.pathname.split("/")[1]);
  }, [currLocation.pathname]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isUserPage = USER_PAGES.includes(currentPage);

  const handleLogout = () => {
    Swal.fire({
      title: "Sign Out?",
      text: "Do you really want to sign out?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Sign Out",
      cancelButtonText: "Stay",
    }).then((result) => {
      if (result.isConfirmed) {
        session.clear();
        navigate("/login");
      }
    });
  };

  const handleUpdateProfile = () => {
    setProfileOpen(false);
    navigate("/form");
  };



  return (
    <div className="mx-auto w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav>
          {/* Main bar */}
          <div className="flex items-center bg-[#1D57A5] px-4 py-2 md:px-6">
          {/* LEFT — Logo */}
          <div className="flex shrink-0 items-center justify-start sm:w-44 md:w-56 ">
            <img
              src={image}
              alt="BSG-logo"
              className="h-10 w-auto cursor-pointer object-contain transition-opacity duration-200 sm:h-14"
              onClick={() => navigate("/")}
            />
          </div>

          {/* CENTER — Title */}
          <div className="flex flex-1 items-center justify-center px-2">
            {title && (
              <h1 className="text-center text-base font-extrabold tracking-wide text-white uppercase sm:text-xl md:text-2xl lg:text-3xl">
                {title}
              </h1>
            )}
          </div>

          {/* RIGHT — Profile or Links */}
          <div className="flex shrink-0 items-center justify-end  sm:w-44 md:w-56">
            {isLoggedIn ? (
              <div
                className="group relative flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 p-2 transition-all hover:bg-white/10"
                onMouseEnter={() => setProfileOpen(true)}
                onMouseLeave={() => setProfileOpen(false)}
              >
                {/* Info (Visible on desktop) */}
                <div className="hidden flex-col items-end justify-center md:flex min-w-[100px] text-right">
                  {["admin", "superadmin"].includes(user?.role) ? (
                    <>
                      <span className="truncate text-xs font-extrabold text-white leading-tight uppercase tracking-wide">
                        ADMIN
                      </span>
                      <span className="mt-0.5 text-[10px] font-semibold text-white/80 uppercase tracking-widest">
                        {detail?.bsg_uid || "DASHBOARD"}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="max-w-[140px] truncate text-[13px] font-bold text-white leading-tight text-right">
                        {displayName}
                      </span>
                      <span className="mt-0.5 text-[11px] font-medium text-white/70 tracking-wider text-right uppercase">
                        {detail?.bsg_uid || user?.bsg_uid || "PENDING UID"}
                      </span>
                    </>
                  )}
                </div>

                {/* Profile Pic (Disabled for Admins completely) */}
                {user?.role !== "admin" ? (
                  <div className="h-8 w-8 overflow-hidden rounded-full border border-white/30 bg-white/20 sm:h-10 sm:w-10 flex shrink-0 justify-center items-center text-white">
                    {photoUrl ? (
                      <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <FiUser size={18} />
                    )}
                  </div>
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white sm:h-10 sm:w-10 border border-white/30 shrink-0">
                     <FiUser size={18} />
                  </div>
                )}

                {/* Hover Modal */}
                {profileOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[320px] overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl transition-all animate-in fade-in slide-in-from-top-2 before:absolute before:-top-4 before:left-0 before:right-0 before:h-4 before:content-['']">
                    {/* Header: Photo + Info */}
                    <div className="mb-5 flex flex-col items-center border-b border-gray-100 pb-5 text-center">
                      {user?.role !== "admin" ? (
                        <>
                          <div className="mb-3 h-[72px] w-[72px] overflow-hidden rounded-full border-[3px] border-[#1D57A5]/10 bg-gray-50 shadow-sm flex items-center justify-center text-gray-300">
                            {photoUrl ? (
                              <img src={photoUrl} alt="User" className="h-full w-full object-cover" />
                            ) : (
                              <FiUser size={24} />
                            )}
                          </div>
                          <div className="mb-3 flex w-full justify-center gap-2 px-2">
                            {detail?.year_of_rastrapati && (
                              <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-[#FFE8C1] py-2 px-1 text-center text-[#B26E00] shadow-sm">
                                <span className="text-[9px] font-bold tracking-wider uppercase leading-tight">
                                  YEAR OF RASHTRAPATI:
                                </span>
                                <span className="mt-1 text-[13px] font-black tracking-widest">
                                  {detail.year_of_rastrapati}
                                </span>
                              </div>
                            )}
                            <div className="flex flex-1 items-center justify-center rounded-xl bg-[#EBF0F6] py-2 px-1 text-center text-[#1D57A5] shadow-sm">
                              <span className="text-[13px] font-black tracking-widest uppercase mt-0.5">
                                {section}
                              </span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <span >
                          {/* BSGUID: {detail?.bsg_uid || "ADM-001"} */}
                        </span>
                      )}
                      <div className="mt-2 flex w-full items-center justify-center gap-1.5 px-2">
                        <span className="text-[12px] font-medium text-[#1D57A5]">Email:</span>
                        <span className="text-[14px] font-bold text-gray-600 truncate">{user?.email}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2.5">
                      {user?.role !== "admin" && (
                        <button
                          onClick={() => { navigate(currentPage === "form" ? "/user-dashboard" : "/form"); setProfileOpen(false); }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D57A5] py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#163f7a] active:scale-95 border border-transparent"
                        >
                          {currentPage === "form" ? "Back to Dashboard" : "Update Profile"}
                        </button>
                      )}
                      {user?.role === "admin" && currentPage !== "admin-dashboard" && (
                        <button
                          onClick={() => { navigate("/admin-dashboard"); setProfileOpen(false); }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D57A5] py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#163f7a] active:scale-95 border border-transparent"
                        >
                          Admin Dashboard
                        </button>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex w-full flex-row-reverse items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 active:scale-95 shadow-sm"
                      >
                         <FiLogOut size={16} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Public mode — nav links */
              <>
                <div className="hidden items-center gap-1 md:flex">
                  {NAV_LINKS.map(({ label, href }) => (
                    <button
                      key={label}
                      onClick={() => navigate(href)}
                      className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white active:scale-95"
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  className="ml-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 md:hidden"
                  onClick={() => setMobileOpen((v) => !v)}
                  aria-label="Toggle menu"
                >
                  {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                </button>
              </>
            )}
          </div>
        </div>
        </nav>

        {/* Mobile dropdown */}
        <div
          className={`overflow-hidden bg-[#163f7a] transition-all duration-300 ${
            mobileOpen ? "max-h-64 py-2" : "max-h-0"
          }`}
        >
          {isUserPage ? (
            <div className="space-y-2 px-5 py-3">
              <p className="text-sm font-semibold text-white">{displayName}</p>
              {user?.role === "user" && (
                <button
                  onClick={() => {
                    handleUpdateProfile();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <FiEdit size={14} /> Update Profile
                </button>
              )}
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg bg-red-500/80 px-3 py-2 text-sm font-bold text-white transition hover:bg-red-600"
              >
                <FiLogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            NAV_LINKS.map(({ label, href }) => (
              <button
                key={label}
                onClick={() => {
                  navigate(href);
                  setMobileOpen(false);
                }}
                className="block w-full px-6 py-2.5 text-left text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
              >
                {label}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
