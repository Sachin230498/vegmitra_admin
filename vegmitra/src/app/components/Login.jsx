import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import logoImg from "./Logo.jpeg";

export function Login({ onLogin }) {
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("mobile"); // mobile | otp
  const [loading, setLoading] = useState(false);

  // ✅ Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (mobile.length !== 10) return;

    setLoading(true);
    try {
      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Auth/MobileNoRegistration",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mobileNo: mobile }),
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        setStep("otp"); // switch UI
      } else {
        alert(data.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
    setLoading(false);
  };

  // ✅ Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    setLoading(true);
    try {
      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Auth/VerifyOtp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mobileNo: mobile,
            otp: otp,
          }),
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        localStorage.setItem("token", data.data.token);
        onLogin(mobile); // final login
      } else {
        alert(data.message || "Invalid OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6B7FE8] via-[#7B6FD8] to-[#210160] p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <img src={logoImg} alt="VegMitra Logo" className="w-20 h-20 mb-4" />
          <h1 className="text-3xl text-gray-900 mb-2">VegMitra</h1>
          <p className="text-gray-500 text-sm">
            Admin & Delivery Partner Portal
          </p>
        </div>

        {/* ✅ MOBILE STEP */}
        {step === "mobile" && (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Mobile Number
              </label>
              <Input
                type="text"
                placeholder="Enter 10-digit mobile number"
                value={mobile}
                onChange={(e) =>
                  setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
              />
            </div>

            <Button
              type="submit"
              disabled={mobile.length !== 10 || loading}
              className="
    w-full
    bg-gradient-to-r from-[#2563c5] via-[#25226f] to-[#0c1bc1]
    hover:from-[#273449] hover:via-[#3730a3] hover:to-[#5b21b6]
    text-white font-semibold
    py-3 rounded-xl
    shadow-md hover:shadow-lg
    transition-all duration-200
    disabled:opacity-50 disabled:cursor-not-allowed
  "
            >
              {loading ? "Sending..." : "Login"}
            </Button>
          </form>
        )}

        {/* ✅ OTP STEP */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Enter OTP
              </label>
              <Input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
              <p className="text-xs text-gray-500 mt-1">OTP sent to {mobile}</p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={otp.length !== 6 || loading}
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>

            {/* 🔁 Change Number */}
            <button
              type="button"
              onClick={() => {
                setStep("mobile");
                setOtp("");
              }}
              className="text-sm text-blue-500 w-full"
            >
              Change Mobile Number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
