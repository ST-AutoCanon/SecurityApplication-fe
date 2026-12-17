// import { useState, useEffect } from "react";
// import axios from "axios";
// import { useAuth } from "../hooks/useAuth";
// import { jwtDecode } from "jwt-decode";
// import { useNavigate, useParams } from "react-router-dom";
// import { Eye, EyeOff, ShieldCheck, DoorOpen, X } from "lucide-react";

// interface LoginPageProps {
//   onSuccess?: () => void;
// }

// export default function LoginPage({ onSuccess }: LoginPageProps) {
//   const { login, error, loading } = useAuth();
//   const navigate = useNavigate();

//   // GET ORGANISATION ID FROM URL
//   const { organisationId: organisationIdParam } = useParams<{
//     organisationId: string;
//   }>();

//   const organisationId = Number(organisationIdParam);

//   const isValidOrganisationId =
//     Number.isSafeInteger(organisationId) && organisationId > 0;

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   // Gates
//   const [gates, setGates] = useState<any[]>([]);
//   const [gateId, setGateId] = useState("");

//   // Gate popup
//   const [showGatePopup, setShowGatePopup] = useState(false);
//   const [gateLoading, setGateLoading] = useState(false);
//   const [gateError, setGateError] = useState("");

//   // Logged-in user
//   const [loggedInUser, setLoggedInUser] = useState<any>(null);

//   const [showPassword, setShowPassword] = useState(false);

//   // URL / organisation error
//   const [pageError, setPageError] = useState("");

//   /*
//    * REMOVE EMAIL AND PASSWORD FROM URL
//    * Preserve organisation ID, other query params and hash.
//    */
//   const cleanLoginUrl = () => {
//     const cleanUrl = new URL(window.location.href);

//     cleanUrl.searchParams.delete("email");
//     cleanUrl.searchParams.delete("password");

//     window.history.replaceState(
//       {},
//       document.title,
//       `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`,
//     );
//   };

//   /*
//    * FETCH GATES AFTER SUCCESSFUL LOGIN
//    */
//   const fetchGates = async (token: string, orgId: string | number) => {
//     setGateLoading(true);
//     setGateError("");

//     try {
//       console.log("Fetching gates for organisation:", orgId);

//       const res = await axios.get(
//         `${import.meta.env.VITE_BACKEND_URL}/api/gates`,
//         {
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         },
//       );

//       const data = res.data;

//       console.log("Get gates response:", data);

//       if (!data.success) {
//         throw new Error(data?.message || "Failed to fetch gates");
//       }

//       const gateList = Array.isArray(data.data) ? data.data : [];

//       setGates(gateList);

//       if (gateList.length === 0) {
//         setGateError("No gates are available for this organization.");

//         return {
//           success: true,
//           gates: [],
//         };
//       }

//       if (gateList.length === 1) {
//         setGateId(String(gateList[0].id));
//       } else {
//         setGateId("");
//       }

//       return {
//         success: true,
//         gates: gateList,
//       };
//     } catch (err: any) {
//       console.error("Failed to fetch gates:", err);

//       setGates([]);
//       setGateId("");

//       setGateError(
//         err?.response?.data?.message || err?.message || "Failed to load gates.",
//       );

//       return {
//         success: false,
//         gates: [],
//       };
//     } finally {
//       setGateLoading(false);
//     }
//   };

//   /*
//    * ROLE-BASED NAVIGATION
//    */
//   const navigateByRole = (role: string) => {
//     onSuccess?.();

//     switch (role) {
//       case "super_admin":
//         navigate("/super_admin/organisation/dashboard");
//         break;

//       case "admin":
//         navigate("/admin/organisation/dashboard");
//         break;

//       case "manager":
//         navigate("/manager");
//         break;

//       case "user":
//         navigate("/user/organisation/dashboard");
//         break;

//       case "security":
//         navigate("/security/organisation/dashboard");
//         break;

//       default:
//         navigate("/dashboard");
//     }
//   };

//   /*
//    * QUICK URL LOGIN
//    *
//    * Example:
//    * /login/80?email=user@example.com&password=123
//    *
//    * Organisation ID comes from the URL path.
//    */
//   useEffect(() => {
//     const handleUrlLogin = async () => {
//       const params = new URLSearchParams(window.location.search);

//       const urlEmail = params.get("email");
//       const urlPassword = params.get("password");

//       if (!urlEmail || !urlPassword) {
//         return;
//       }

//       // Validate organisation ID
//       if (!isValidOrganisationId) {
//         setPageError("Invalid organisation ID. Please check the login URL.");

//         cleanLoginUrl();
//         return;
//       }

//       try {
//         console.log("=================================");
//         console.log("QUICK URL LOGIN");
//         console.log("Email:", urlEmail);
//         console.log("Organisation ID:", organisationId);
//         console.log("=================================");

//         const result = await login(urlEmail, urlPassword, organisationId);

//         const token = result?.data?.token || result?.token;

//         if (!token) {
//           throw new Error("Token not found");
//         }

//         console.log("URL login successful");

//         // Remove credentials, preserve organisation ID
//         cleanLoginUrl();

//         const user: any = jwtDecode(token);

//         console.log("URL logged-in user:", user);

//         setLoggedInUser(user);

//         console.log("Authenticated organisation:", organisationId);

//         // SECURITY USER
//         if (user.role === "security") {
//           const gateResult = await fetchGates(token, organisationId);

//           console.log("URL login gate result:", gateResult);

//           if (!gateResult.success) {
//             return;
//           }

//           // No gates -> direct dashboard
//           if (gateResult.gates.length === 0) {
//             navigateByRole("security");
//             return;
//           }

//           // Gates exist -> show popup
//           setShowGatePopup(true);
//           return;
//         }

//         // ALL OTHER ROLES
//         navigateByRole(user.role);
//       } catch (err: any) {
//         console.error("Quick URL login failed:", err);

//         // Remove credentials even if login fails
//         cleanLoginUrl();
//       }
//     };

//     handleUrlLogin();
//   }, [login, navigate, onSuccess, isValidOrganisationId, organisationId]);

//   /*
//    * NORMAL LOGIN
//    */
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     setPageError("");

//     // Validate organisation ID
//     if (!isValidOrganisationId) {
//       setPageError("Invalid organisation ID. Please check the login URL.");
//       return;
//     }

//     try {
//       const result = await login(email, password, organisationId);

//       const token = result?.data?.token || result?.token;

//       if (!token) {
//         throw new Error("Token not found");
//       }

//       const user: any = jwtDecode(token);

//       setLoggedInUser(user);

//       console.log("Authenticated organisation:", organisationId);

//       // SECURITY ONLY
//       if (user.role === "security") {
//         const gateResult = await fetchGates(token, organisationId);

//         console.log("Gate result:", gateResult);

//         if (!gateResult.success) {
//           return;
//         }

//         // No gates -> direct login
//         if (gateResult.gates.length === 0) {
//           navigateByRole("security");
//           return;
//         }

//         // Gates exist -> show popup
//         setShowGatePopup(true);
//         return;
//       }

//       // ALL OTHER ROLES
//       navigateByRole(user.role);
//     } catch (err) {
//       console.error("Login failed:", err);
//     }
//   };

//   /*
//    * GATE SELECTION
//    */
//   const handleGateContinue = () => {
//     setGateError("");

//     if (!gateId) {
//       setGateError("Please select a gate.");
//       return;
//     }

//     const selectedGate = gates.find(
//       (gate) => String(gate.id) === String(gateId),
//     );

//     if (!selectedGate) {
//       setGateError("Selected gate was not found.");
//       return;
//     }

//     // Store complete gate object
//     sessionStorage.setItem("selectedGate", JSON.stringify(selectedGate));

//     // Store gate ID separately
//     sessionStorage.setItem("selectedGateId", String(selectedGate.id));

//     setShowGatePopup(false);

//     // Navigate according to logged-in role
//     switch (loggedInUser?.role) {
//       case "super_admin":
//         navigateByRole("super_admin");
//         break;

//       case "admin":
//         navigateByRole("admin");
//         break;

//       case "security":
//         navigateByRole("security");
//         break;

//       case "manager":
//         navigateByRole("manager");
//         break;

//       case "user":
//         navigateByRole("user");
//         break;

//       default:
//         navigateByRole("dashboard");
//     }
//   };

//   /*
//    * CLOSE GATE POPUP
//    */
//   const handleCloseGatePopup = () => {
//     setShowGatePopup(false);
//     setGateId("");
//     setGates([]);
//     setGateError("");

//     navigate("/");
//   };

//   return (
//     <>
//       {/* =========================================
//           SMART ENTRY LOGIN POPUP
//       ========================================== */}

//       {!showGatePopup && (
//         <div
//           className="
//             fixed inset-0 z-[100]
//             flex items-center justify-center
//             overflow-y-auto
//             bg-black/70
//             p-[clamp(5px,1.5vh,16px)]
//           "
//           style={{
//             minHeight: "100dvh",
//             WebkitOverflowScrolling: "touch",
//           }}
//         >
//           {/* OUTER BLUE SHELL */}
//           <div
//             className="
//               relative
//               w-[min(100%,380px)]
//               max-h-[calc(100dvh-12px)]
//               overflow-y-auto
//               overscroll-contain
//               rounded-2xl
//               bg-[#020b3d]
//               p-[clamp(6px,1.2vh,12px)]
//               shadow-2xl
//             "
//             style={{
//               scrollbarWidth: "thin",
//             }}
//           >
//             {/* CLOSE BUTTON */}
//             <button
//               type="button"
//               onClick={() => navigate("/")}
//               className="
//                 absolute right-3 top-3 z-50
//                 flex h-8 w-8
//                 items-center justify-center
//                 rounded-full
//                 text-white
//                 transition
//                 hover:bg-white/10
//                 hover:text-cyan-300
//                 active:scale-95
//               "
//               aria-label="Close login"
//             >
//               <X size={22} />
//             </button>

//             {/* INNER LOGIN CARD */}
//             <div
//               className="
//                 rounded-2xl
//                 border border-white/20
//                 bg-white/10
//                 p-[clamp(10px,2.5vh,22px)]
//                 text-white
//                 backdrop-blur-xl
//               "
//             >
//               {/* HEADER */}
//               <div className="mb-[clamp(6px,1.5vh,16px)] text-center">
//                 <div className="mb-2 flex justify-center">
//                   <div
//                     className="
//                       flex
//                       h-[clamp(30px,7vh,42px)]
//                       w-[clamp(30px,7vh,42px)]
//                       items-center justify-center
//                       rounded-xl
//                       bg-gradient-to-r
//                       from-blue-600 to-cyan-500
//                     "
//                   >
//                     <ShieldCheck size={21} />
//                   </div>
//                 </div>

//                 <h2 className="text-[clamp(16px,3.8vh,21px)] font-bold">
//                   Smart Entry Login
//                 </h2>

//                 <p className="mt-1 text-[clamp(10px,2.2vh,12px)] text-gray-300">
//                   Secure Access Portal
//                 </p>
//               </div>

//               {/* LOGIN FORM */}
//               <form
//                 onSubmit={handleSubmit}
//                 className="space-y-[clamp(6px,1.5vh,12px)]"
//               >
//                 {/* EMAIL */}
//                 <div>
//                   <label className="mb-1 block text-xs text-gray-300">
//                     Email-Id
//                   </label>

//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="you@example.com"
//                     className="
//                       w-full rounded-lg
//                       border border-white/20
//                       bg-white/10
//                       px-3
//                       py-[clamp(6px,1.5vh,10px)]
//                       text-sm text-white
//                       outline-none
//                       placeholder:text-gray-400
//                       focus:ring-2 focus:ring-cyan-400
//                     "
//                     required
//                   />
//                 </div>

//                 {/* PASSWORD */}
//                 <div>
//                   <label className="mb-1 block text-xs text-gray-300">
//                     Password
//                   </label>

//                   <div className="relative">
//                     <input
//                       type={showPassword ? "text" : "password"}
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       placeholder="••••••••"
//                       className="
//                         w-full rounded-lg
//                         border border-white/20
//                         bg-white/10
//                         px-3 pr-10
//                         py-[clamp(6px,1.5vh,10px)]
//                         text-sm text-white
//                         outline-none
//                         placeholder:text-gray-400
//                         focus:ring-2 focus:ring-cyan-400
//                       "
//                       required
//                     />

//                     <button
//                       type="button"
//                       onClick={() => setShowPassword(!showPassword)}
//                       className="
//                         absolute right-3 top-1/2
//                         -translate-y-1/2
//                         text-gray-300
//                         hover:text-white
//                       "
//                       aria-label={
//                         showPassword ? "Hide password" : "Show password"
//                       }
//                     >
//                       {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                     </button>
//                   </div>

//                   {/* FORGOT PASSWORD */}
//                   <div className="mt-1 flex justify-end">
//                     <button
//                       type="button"
//                       className="
//                         text-[11px]
//                         text-cyan-300
//                         hover:underline
//                       "
//                       onClick={() => {
//                         if (!isValidOrganisationId) {
//                           setPageError("Invalid organisation ID.");
//                           return;
//                         }

//                         onSuccess?.();

//                         navigate(
//                           `/forgot-password?organisation_id=${organisationId}`,
//                         );
//                       }}
//                     >
//                       Forgot Password?
//                     </button>
//                   </div>
//                 </div>

//                 {/* ORGANISATION / URL ERROR */}
//                 {pageError && (
//                   <div
//                     className="
//                       rounded-lg
//                       border border-red-400
//                       bg-red-500/20
//                       px-3 py-2
//                       text-xs text-red-200
//                     "
//                   >
//                     {pageError}
//                   </div>
//                 )}

//                 {/* LOGIN ERROR */}
//                 {error && (
//                   <div
//                     className="
//                       rounded-lg
//                       border border-red-400
//                       bg-red-500/20
//                       px-3 py-2
//                       text-xs text-red-200
//                     "
//                   >
//                     {error}
//                   </div>
//                 )}

//                 {/* SUBMIT */}
//                 <button
//                   type="submit"
//                   disabled={loading || !isValidOrganisationId}
//                   className="
//                     w-full rounded-lg
//                     bg-gradient-to-r
//                     from-blue-600 to-cyan-500
//                     py-[clamp(7px,1.7vh,11px)]
//                     text-sm font-semibold
//                     text-white
//                     transition
//                     hover:opacity-90
//                     active:scale-[0.99]
//                     disabled:opacity-50
//                   "
//                 >
//                   {loading ? "Logging in..." : "Login"}
//                 </button>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* =========================================
//           SECURITY GATE SELECTION POPUP
//       ========================================== */}

//       {showGatePopup && (
//         <div
//           className="
//             fixed inset-0 z-[200]
//             flex items-center justify-center
//             overflow-y-auto
//             bg-black/80
//             p-[clamp(5px,1.5vh,16px)]
//           "
//           style={{
//             minHeight: "100dvh",
//             WebkitOverflowScrolling: "touch",
//           }}
//         >
//           {/* OUTER GATE SHELL */}
//           <div
//             className="
//               relative my-auto
//               w-[min(100%,380px)]
//               max-h-[calc(100dvh-12px)]
//               overflow-y-auto
//               overscroll-contain
//               rounded-2xl
//               bg-[#020b3d]
//               p-[clamp(6px,1.2vh,12px)]
//               shadow-2xl
//             "
//           >
//             {/* CLOSE */}
//             <button
//               type="button"
//               onClick={handleCloseGatePopup}
//               className="
//                 absolute right-3 top-3 z-10
//                 flex h-8 w-8
//                 items-center justify-center
//                 rounded-full
//                 text-gray-300
//                 transition
//                 hover:bg-white/10
//                 hover:text-white
//               "
//               aria-label="Close gate selection"
//             >
//               <X size={20} />
//             </button>

//             {/* INNER GATE CARD */}
//             <div
//               className="
//                 rounded-2xl
//                 border border-white/20
//                 bg-white/10
//                 p-[clamp(10px,2.5vh,22px)]
//                 text-white
//                 backdrop-blur-xl
//               "
//             >
//               {/* HEADER */}
//               <div className="mb-[clamp(8px,2vh,18px)] text-center">
//                 <div className="mb-2 flex justify-center">
//                   <div
//                     className="
//                       flex
//                       h-[clamp(30px,7vh,42px)]
//                       w-[clamp(30px,7vh,42px)]
//                       items-center justify-center
//                       rounded-xl
//                       bg-gradient-to-r
//                       from-blue-600 to-cyan-500
//                     "
//                   >
//                     <DoorOpen size={21} />
//                   </div>
//                 </div>

//                 <h2 className="text-[clamp(16px,3.8vh,21px)] font-bold">
//                   Select Gate
//                 </h2>

//                 <p className="mt-1 text-xs text-gray-300">
//                   Select the gate you want to access
//                 </p>
//               </div>

//               {/* GATE SELECT */}
//               <div>
//                 <label className="mb-1 flex items-center gap-1 text-xs text-gray-300">
//                   <DoorOpen size={12} />
//                   Gate
//                 </label>

//                 {gateLoading ? (
//                   <div
//                     className="
//                       w-full rounded-lg
//                       border border-white/20
//                       bg-white/10
//                       px-3 py-2.5
//                       text-center text-sm text-gray-300
//                     "
//                   >
//                     Loading gates...
//                   </div>
//                 ) : (
//                   <select
//                     value={gateId}
//                     onChange={(e) => {
//                       setGateId(e.target.value);
//                       setGateError("");
//                     }}
//                     className="
//                       w-full rounded-lg
//                       border border-white/20
//                       bg-white/10
//                       px-3
//                       py-[clamp(7px,1.5vh,11px)]
//                       text-sm text-white
//                       outline-none
//                       focus:ring-2 focus:ring-cyan-400
//                     "
//                   >
//                     <option value="" className="text-black">
//                       Select Gate
//                     </option>

//                     {gates.map((gate: any) => (
//                       <option
//                         key={gate.id}
//                         value={gate.id}
//                         className="text-black"
//                       >
//                         {gate.name}
//                       </option>
//                     ))}
//                   </select>
//                 )}
//               </div>

//               {/* GATE ERROR */}
//               {gateError && (
//                 <div
//                   className="
//                     mt-3 rounded-lg
//                     border border-red-400
//                     bg-red-500/20
//                     px-3 py-2
//                     text-xs text-red-200
//                   "
//                 >
//                   {gateError}
//                 </div>
//               )}

//               {/* CONTINUE */}
//               <button
//                 type="button"
//                 onClick={handleGateContinue}
//                 disabled={gateLoading || gates.length === 0 || !gateId}
//                 className="
//                   mt-[clamp(8px,2vh,16px)]
//                   w-full rounded-lg
//                   bg-gradient-to-r
//                   from-blue-600 to-cyan-500
//                   py-[clamp(7px,1.7vh,11px)]
//                   text-sm font-semibold
//                   text-white
//                   transition
//                   hover:opacity-90
//                   active:scale-[0.99]
//                   disabled:opacity-50
//                 "
//               >
//                 Continue
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }


import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import { jwtDecode } from "jwt-decode";
import { useNavigate, useParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  DoorOpen,
  X,
  Delete,
  ArrowBigUp,
  Check,
} from "lucide-react";

interface LoginPageProps {
  onSuccess?: () => void;
}

type ActiveField = "email" | "password" | null;

const LETTER_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const SYMBOL_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["@", "#", "$", "%", "&", "-", "+", "(", ")"],
  ["*", '"', "'", ":", ";", "!", "?", "/", "_"],
];

export default function LoginPage({ onSuccess }: LoginPageProps) {
  const { login, error, loading } = useAuth();
  const navigate = useNavigate();

  const { organisationId: organisationIdParam } = useParams<{
    organisationId: string;
  }>();

  const organisationId = Number(organisationIdParam);

  const isValidOrganisationId =
    Number.isSafeInteger(organisationId) && organisationId > 0;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Custom touchscreen keyboard
  const [activeField, setActiveField] = useState<ActiveField>(null);
  const [shiftEnabled, setShiftEnabled] = useState(false);
  const [showSymbols, setShowSymbols] = useState(false);

  // Gates
  const [gates, setGates] = useState<any[]>([]);
  const [gateId, setGateId] = useState("");

  // Gate popup
  const [showGatePopup, setShowGatePopup] = useState(false);
  const [gateLoading, setGateLoading] = useState(false);
  const [gateError, setGateError] = useState("");

  // Logged-in user
  const [loggedInUser, setLoggedInUser] = useState<any>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [pageError, setPageError] = useState("");

  /*
   * CLOSE CUSTOM KEYBOARD
   */
  const closeKeyboard = () => {
    setActiveField(null);
    setShiftEnabled(false);
    setShowSymbols(false);
  };

  /*
   * VIRTUAL KEYBOARD INPUT
   */
  const handleVirtualKey = (key: string) => {
    if (!activeField) return;

    const currentValue = activeField === "email" ? email : password;

    const updateValue =
      activeField === "email" ? setEmail : setPassword;

    if (key === "DONE") {
      closeKeyboard();
      return;
    }

    if (key === "SHIFT") {
      setShiftEnabled((previous) => !previous);
      return;
    }

    if (key === "SYMBOLS") {
      setShowSymbols((previous) => !previous);
      return;
    }

    if (key === "BACKSPACE") {
      updateValue(currentValue.slice(0, -1));
      return;
    }

    if (key === "SPACE") {
      updateValue(currentValue + " ");
      return;
    }

    if (key === "CLEAR") {
      updateValue("");
      return;
    }

    const character =
      shiftEnabled && /^[a-z]$/i.test(key)
        ? key.toUpperCase()
        : key;

    updateValue(currentValue + character);

    if (shiftEnabled) {
      setShiftEnabled(false);
    }
  };

  /*
   * REMOVE EMAIL AND PASSWORD FROM URL
   */
  const cleanLoginUrl = () => {
    const cleanUrl = new URL(window.location.href);

    cleanUrl.searchParams.delete("email");
    cleanUrl.searchParams.delete("password");

    window.history.replaceState(
      {},
      document.title,
      `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`,
    );
  };

  /*
   * FETCH GATES AFTER SUCCESSFUL LOGIN
   */
  const fetchGates = async (
    token: string,
    orgId: string | number,
  ) => {
    setGateLoading(true);
    setGateError("");

    try {
      console.log("Fetching gates for organisation:", orgId);

      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/gates`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = res.data;

      console.log("Get gates response:", data);

      if (!data.success) {
        throw new Error(data?.message || "Failed to fetch gates");
      }

      const gateList = Array.isArray(data.data) ? data.data : [];

      setGates(gateList);

      if (gateList.length === 0) {
        setGateError(
          "No gates are available for this organization.",
        );

        return {
          success: true,
          gates: [],
        };
      }

      if (gateList.length === 1) {
        setGateId(String(gateList[0].id));
      } else {
        setGateId("");
      }

      return {
        success: true,
        gates: gateList,
      };
    } catch (err: any) {
      console.error("Failed to fetch gates:", err);

      setGates([]);
      setGateId("");

      setGateError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load gates.",
      );

      return {
        success: false,
        gates: [],
      };
    } finally {
      setGateLoading(false);
    }
  };

  /*
   * ROLE-BASED NAVIGATION
   */
  const navigateByRole = (role: string) => {
    closeKeyboard();
    onSuccess?.();

    switch (role) {
      case "super_admin":
        navigate("/super_admin/organisation/dashboard");
        break;

      case "admin":
        navigate("/admin/organisation/dashboard");
        break;

      case "manager":
        navigate("/manager");
        break;

      case "user":
        navigate("/user/organisation/dashboard");
        break;

      case "security":
        navigate("/security/organisation/dashboard");
        break;

      default:
        navigate("/dashboard");
    }
  };

  /*
   * QUICK URL LOGIN
   */
  useEffect(() => {
    const handleUrlLogin = async () => {
      const params = new URLSearchParams(window.location.search);

      const urlEmail = params.get("email");
      const urlPassword = params.get("password");

      if (!urlEmail || !urlPassword) return;

      if (!isValidOrganisationId) {
        setPageError(
          "Invalid organisation ID. Please check the login URL.",
        );

        cleanLoginUrl();
        return;
      }

      try {
        console.log("QUICK URL LOGIN");
        console.log("Email:", urlEmail);
        console.log("Organisation ID:", organisationId);

        const result = await login(
          urlEmail,
          urlPassword,
          organisationId,
        );

        const token = result?.data?.token || result?.token;

        if (!token) {
          throw new Error("Token not found");
        }

        cleanLoginUrl();

        const user: any = jwtDecode(token);

        setLoggedInUser(user);

        if (user.role === "security") {
          const gateResult = await fetchGates(
            token,
            organisationId,
          );

          if (!gateResult.success) return;

          if (gateResult.gates.length === 0) {
            navigateByRole("security");
            return;
          }

          setShowGatePopup(true);
          return;
        }

        navigateByRole(user.role);
      } catch (err: any) {
        console.error("Quick URL login failed:", err);
        cleanLoginUrl();
      }
    };

    handleUrlLogin();
  }, [
    login,
    navigate,
    onSuccess,
    isValidOrganisationId,
    organisationId,
  ]);

  /*
   * NORMAL LOGIN
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    closeKeyboard();
    setPageError("");

    if (!isValidOrganisationId) {
      setPageError(
        "Invalid organisation ID. Please check the login URL.",
      );
      return;
    }

    try {
      const result = await login(
        email,
        password,
        organisationId,
      );

      const token = result?.data?.token || result?.token;

      if (!token) {
        throw new Error("Token not found");
      }

      const user: any = jwtDecode(token);

      setLoggedInUser(user);

      console.log("Authenticated organisation:", organisationId);

      if (user.role === "security") {
        const gateResult = await fetchGates(
          token,
          organisationId,
        );

        if (!gateResult.success) return;

        if (gateResult.gates.length === 0) {
          navigateByRole("security");
          return;
        }

        setShowGatePopup(true);
        return;
      }

      navigateByRole(user.role);
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  /*
   * GATE SELECTION
   */
  const handleGateContinue = () => {
    setGateError("");

    if (!gateId) {
      setGateError("Please select a gate.");
      return;
    }

    const selectedGate = gates.find(
      (gate) => String(gate.id) === String(gateId),
    );

    if (!selectedGate) {
      setGateError("Selected gate was not found.");
      return;
    }

    sessionStorage.setItem(
      "selectedGate",
      JSON.stringify(selectedGate),
    );

    sessionStorage.setItem(
      "selectedGateId",
      String(selectedGate.id),
    );

    setShowGatePopup(false);

    navigateByRole(loggedInUser?.role || "dashboard");
  };

  /*
   * CLOSE GATE POPUP
   */
  const handleCloseGatePopup = () => {
    setShowGatePopup(false);
    setGateId("");
    setGates([]);
    setGateError("");

    navigate("/");
  };

  /*
   * KEYBOARD ROW RENDERER
   */
  const renderKeyboardRow = (row: string[]) => (
    <div className="flex w-full justify-center gap-1">
      {row.map((key) => (
        <button
          key={key}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleVirtualKey(key)}
          className="
            flex h-9 min-w-0 flex-1
            items-center justify-center
            rounded-md
            border border-white/20
            bg-[#253d79]
            text-sm font-semibold text-white
            shadow-sm
            transition
            hover:bg-blue-500
            active:scale-95
            active:bg-cyan-500
          "
        >
          {shiftEnabled && /^[a-z]$/i.test(key)
            ? key.toUpperCase()
            : key}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {/* =========================================
          SMART ENTRY LOGIN POPUP
      ========================================== */}

      {!showGatePopup && (
        <div
          className={`
            fixed inset-0 z-[100]
            flex items-center justify-center
            overflow-y-auto
            bg-black/70
            p-[clamp(5px,1.5vh,16px)]
            ${activeField ? "!items-start !pb-[205px]" : ""}
          `}
          style={{
            minHeight: "100dvh",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {/* OUTER BLUE SHELL */}
          <div
            className={`
              relative
              w-[min(100%,380px)]
              overflow-y-auto
              overscroll-contain
              rounded-2xl
              bg-[#020b3d]
              p-[clamp(6px,1.2vh,12px)]
              shadow-2xl
              ${activeField ? "my-2 max-h-[calc(100dvh-220px)]" : "max-h-[calc(100dvh-12px)]"}
            `}
            style={{
              scrollbarWidth: "thin",
            }}
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => {
                closeKeyboard();
                navigate("/");
              }}
              className="
                absolute right-3 top-3 z-50
                flex h-8 w-8
                items-center justify-center
                rounded-full
                text-white
                transition
                hover:bg-white/10
                hover:text-cyan-300
                active:scale-95
              "
              aria-label="Close login"
            >
              <X size={22} />
            </button>

            {/* INNER LOGIN CARD */}
            <div
              className="
                rounded-2xl
                border border-white/20
                bg-white/10
                p-[clamp(10px,2.5vh,22px)]
                text-white
                backdrop-blur-xl
              "
            >
              {/* HEADER */}
              <div className="mb-[clamp(6px,1.5vh,16px)] text-center">
                <div className="mb-2 flex justify-center">
                  <div
                    className="
                      flex h-[clamp(30px,7vh,42px)]
                      w-[clamp(30px,7vh,42px)]
                      items-center justify-center
                      rounded-xl
                      bg-gradient-to-r
                      from-blue-600 to-cyan-500
                    "
                  >
                    <ShieldCheck size={21} />
                  </div>
                </div>

                <h2 className="text-[clamp(16px,3.8vh,21px)] font-bold">
                  Smart Entry Login
                </h2>

                <p className="mt-1 text-[clamp(10px,2.2vh,12px)] text-gray-300">
                  Secure Access Portal
                </p>
              </div>

              {/* LOGIN FORM */}
              <form
                onSubmit={handleSubmit}
                className="space-y-[clamp(6px,1.5vh,12px)]"
              >
                {/* EMAIL */}
                <div>
                  <label className="mb-1 block text-xs text-gray-300">
                    Email-Id
                  </label>

                  <input
                    type="email"
                    inputMode="none"
                    autoComplete="username"
                    value={email}
                    onFocus={() => {
                      setActiveField("email");
                      setShowSymbols(false);
                      setShiftEnabled(false);
                    }}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="
                      w-full rounded-lg
                      border border-white/20
                      bg-white/10
                      px-3
                      py-[clamp(6px,1.5vh,10px)]
                      text-sm text-white
                      outline-none
                      placeholder:text-gray-400
                      focus:ring-2 focus:ring-cyan-400
                    "
                    required
                  />
                </div>

                {/* PASSWORD */}
                <div>
                  <label className="mb-1 block text-xs text-gray-300">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      inputMode="none"
                      autoComplete="current-password"
                      value={password}
                      onFocus={() => {
                        setActiveField("password");
                        setShowSymbols(false);
                        setShiftEnabled(false);
                      }}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="
                        w-full rounded-lg
                        border border-white/20
                        bg-white/10
                        px-3 pr-10
                        py-[clamp(6px,1.5vh,10px)]
                        text-sm text-white
                        outline-none
                        placeholder:text-gray-400
                        focus:ring-2 focus:ring-cyan-400
                      "
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="
                        absolute right-3 top-1/2
                        -translate-y-1/2
                        text-gray-300
                        hover:text-white
                      "
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {/* FORGOT PASSWORD */}
                  <div className="mt-1 flex justify-end">
                    <button
                      type="button"
                      className="
                        text-[11px]
                        text-cyan-300
                        hover:underline
                      "
                      onClick={() => {
                        closeKeyboard();

                        if (!isValidOrganisationId) {
                          setPageError("Invalid organisation ID.");
                          return;
                        }

                        onSuccess?.();

                        navigate(
                          `/forgot-password?organisation_id=${organisationId}`,
                        );
                      }}
                    >
                      Forgot Password?
                    </button>
                  </div>
                </div>

                {/* ORGANISATION ERROR */}
                {pageError && (
                  <div
                    className="
                      rounded-lg border border-red-400
                      bg-red-500/20 px-3 py-2
                      text-xs text-red-200
                    "
                  >
                    {pageError}
                  </div>
                )}

                {/* LOGIN ERROR */}
                {error && (
                  <div
                    className="
                      rounded-lg border border-red-400
                      bg-red-500/20 px-3 py-2
                      text-xs text-red-200
                    "
                  >
                    {error}
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading || !isValidOrganisationId}
                  className="
                    w-full rounded-lg
                    bg-gradient-to-r
                    from-blue-600 to-cyan-500
                    py-[clamp(7px,1.7vh,11px)]
                    text-sm font-semibold
                    text-white transition
                    hover:opacity-90
                    active:scale-[0.99]
                    disabled:opacity-50
                  "
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          CUSTOM TOUCHSCREEN KEYBOARD
      ========================================== */}

      {!showGatePopup && activeField && (
        <div
          className="
            fixed bottom-0 left-0 z-[300]
            w-full
            border-t border-cyan-400/40
            bg-[#07142f]
            px-2 pb-[max(6px,env(safe-area-inset-bottom))]
            pt-2
            shadow-[0_-8px_30px_rgba(0,0,0,0.5)]
          "
        >
          {/* KEYBOARD HEADER */}
          <div className="mb-2 flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-cyan-300">
                {activeField === "email"
                  ? "EMAIL KEYBOARD"
                  : "PASSWORD KEYBOARD"}
              </span>

              <span className="text-[10px] text-gray-400">
                {activeField === "email"
                  ? "Enter your email"
                  : "Enter your password"}
              </span>
            </div>

            <button
              type="button"
              onClick={closeKeyboard}
              className="
                flex h-8 items-center gap-1
                rounded-lg bg-cyan-500 px-3
                text-xs font-bold text-white
                active:bg-cyan-600
              "
            >
              <Check size={15} />
              Done
            </button>
          </div>

          {/* KEYBOARD KEYS */}
          <div className="mx-auto flex max-w-[850px] flex-col gap-1.5">
            {/* NUMBER ROW */}
            {activeField === "password" && (
              <div className="flex justify-center gap-1">
                {(showSymbols
                  ? SYMBOL_ROWS[0]
                  : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]
                ).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleVirtualKey(key)}
                    className="
                      flex h-8 min-w-0 flex-1
                      items-center justify-center
                      rounded-md border border-white/20
                      bg-[#253d79]
                      text-sm font-semibold text-white
                      active:bg-cyan-500
                    "
                  >
                    {key}
                  </button>
                ))}
              </div>
            )}

            {/* LETTER / SYMBOL ROWS */}
            {(showSymbols ? SYMBOL_ROWS.slice(1) : LETTER_ROWS.slice(0, 2)).map(
              (row, index) => (
                <div
                  key={`${showSymbols ? "symbol" : "letter"}-${index}`}
                  className="flex justify-center gap-1"
                >
                  {row.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleVirtualKey(key)}
                      className="
                        flex h-9 min-w-0 flex-1
                        items-center justify-center
                        rounded-md border border-white/20
                        bg-[#253d79]
                        text-sm font-semibold text-white
                        active:bg-cyan-500
                      "
                    >
                      {shiftEnabled && /^[a-z]$/i.test(key)
                        ? key.toUpperCase()
                        : key}
                    </button>
                  ))}
                </div>
              ),
            )}

            {/* LAST LETTER ROW + SHIFT + BACKSPACE */}
            <div className="flex justify-center gap-1">
              <button
                type="button"
                onClick={() => handleVirtualKey("SHIFT")}
                className={`
                  flex h-9 min-w-[42px] items-center
                  justify-center rounded-md
                  border border-white/20
                  ${shiftEnabled ? "bg-cyan-500" : "bg-[#354d82]"}
                  text-white
                `}
              >
                <ArrowBigUp size={19} />
              </button>

              {(showSymbols
                ? SYMBOL_ROWS[2]
                : LETTER_ROWS[2]
              ).map((key) => (
                <button
                  key={key}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleVirtualKey(key)}
                  className="
                    flex h-9 min-w-0 flex-1
                    items-center justify-center
                    rounded-md border border-white/20
                    bg-[#253d79]
                    text-sm font-semibold text-white
                    active:bg-cyan-500
                  "
                >
                  {shiftEnabled && /^[a-z]$/i.test(key)
                    ? key.toUpperCase()
                    : key}
                </button>
              ))}

              <button
                type="button"
                onClick={() => handleVirtualKey("BACKSPACE")}
                className="
                  flex h-9 min-w-[48px] items-center
                  justify-center rounded-md
                  border border-white/20
                  bg-[#354d82] text-white
                  active:bg-red-500
                "
              >
                <Delete size={19} />
              </button>
            </div>

            {/* BOTTOM ROW */}
            <div className="flex justify-center gap-1">
              <button
                type="button"
                onClick={() => handleVirtualKey("SYMBOLS")}
                className="
                  h-9 min-w-[55px] rounded-md
                  bg-[#354d82] text-xs font-bold text-white
                  active:bg-cyan-500
                "
              >
                {showSymbols ? "ABC" : "?123"}
              </button>

              {activeField === "email" && (
                <>
                  <button
                    type="button"
                    onClick={() => handleVirtualKey("@")}
                    className="
                      h-9 min-w-[45px] rounded-md
                      bg-[#253d79] text-sm font-bold text-white
                      active:bg-cyan-500
                    "
                  >
                    @
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVirtualKey(".")}
                    className="
                      h-9 min-w-[45px] rounded-md
                      bg-[#253d79] text-sm font-bold text-white
                      active:bg-cyan-500
                    "
                  >
                    .
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleVirtualKey("SPACE")}
                className="
                  h-9 flex-1 rounded-md
                  bg-[#354d82] text-xs text-white
                  active:bg-cyan-500
                "
              >
                Space
              </button>

              <button
                type="button"
                onClick={() => handleVirtualKey("BACKSPACE")}
                className="
                  h-9 min-w-[45px] rounded-md
                  bg-[#354d82] text-white
                  active:bg-red-500
                "
              >
                <Delete size={17} className="mx-auto" />
              </button>

              <button
                type="button"
                onClick={() => handleVirtualKey("DONE")}
                className="
                  h-9 min-w-[65px] rounded-md
                  bg-gradient-to-r from-blue-600 to-cyan-500
                  text-xs font-bold text-white
                  active:opacity-80
                "
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          SECURITY GATE SELECTION POPUP
      ========================================== */}

      {showGatePopup && (
        <div
          className="
            fixed inset-0 z-[200]
            flex items-center justify-center
            overflow-y-auto
            bg-black/80
            p-[clamp(5px,1.5vh,16px)]
          "
          style={{
            minHeight: "100dvh",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <div
            className="
              relative my-auto
              w-[min(100%,380px)]
              max-h-[calc(100dvh-12px)]
              overflow-y-auto
              overscroll-contain
              rounded-2xl
              bg-[#020b3d]
              p-[clamp(6px,1.2vh,12px)]
              shadow-2xl
            "
          >
            {/* CLOSE */}
            <button
              type="button"
              onClick={handleCloseGatePopup}
              className="
                absolute right-3 top-3 z-10
                flex h-8 w-8 items-center justify-center
                rounded-full text-gray-300
                transition hover:bg-white/10 hover:text-white
              "
              aria-label="Close gate selection"
            >
              <X size={20} />
            </button>

            <div
              className="
                rounded-2xl border border-white/20
                bg-white/10
                p-[clamp(10px,2.5vh,22px)]
                text-white backdrop-blur-xl
              "
            >
              {/* HEADER */}
              <div className="mb-[clamp(8px,2vh,18px)] text-center">
                <div className="mb-2 flex justify-center">
                  <div
                    className="
                      flex h-[clamp(30px,7vh,42px)]
                      w-[clamp(30px,7vh,42px)]
                      items-center justify-center
                      rounded-xl
                      bg-gradient-to-r from-blue-600 to-cyan-500
                    "
                  >
                    <DoorOpen size={21} />
                  </div>
                </div>

                <h2 className="text-[clamp(16px,3.8vh,21px)] font-bold">
                  Select Gate
                </h2>

                <p className="mt-1 text-xs text-gray-300">
                  Select the gate you want to access
                </p>
              </div>

              {/* GATE SELECT */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs text-gray-300">
                  <DoorOpen size={12} />
                  Gate
                </label>

                {gateLoading ? (
                  <div
                    className="
                      w-full rounded-lg border border-white/20
                      bg-white/10 px-3 py-2.5
                      text-center text-sm text-gray-300
                    "
                  >
                    Loading gates...
                  </div>
                ) : (
                  <select
                    value={gateId}
                    onChange={(e) => {
                      setGateId(e.target.value);
                      setGateError("");
                    }}
                    className="
                      w-full rounded-lg border border-white/20
                      bg-white/10 px-3
                      py-[clamp(7px,1.5vh,11px)]
                      text-sm text-white outline-none
                      focus:ring-2 focus:ring-cyan-400
                    "
                  >
                    <option value="" className="text-black">
                      Select Gate
                    </option>

                    {gates.map((gate: any) => (
                      <option
                        key={gate.id}
                        value={gate.id}
                        className="text-black"
                      >
                        {gate.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* GATE ERROR */}
              {gateError && (
                <div
                  className="
                    mt-3 rounded-lg border border-red-400
                    bg-red-500/20 px-3 py-2
                    text-xs text-red-200
                  "
                >
                  {gateError}
                </div>
              )}

              {/* CONTINUE */}
              <button
                type="button"
                onClick={handleGateContinue}
                disabled={
                  gateLoading || gates.length === 0 || !gateId
                }
                className="
                  mt-[clamp(8px,2vh,16px)]
                  w-full rounded-lg
                  bg-gradient-to-r from-blue-600 to-cyan-500
                  py-[clamp(7px,1.7vh,11px)]
                  text-sm font-semibold text-white
                  transition hover:opacity-90
                  active:scale-[0.99] disabled:opacity-50
                "
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
