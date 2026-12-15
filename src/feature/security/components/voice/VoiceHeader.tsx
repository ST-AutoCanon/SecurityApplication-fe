
import React from "react";
import { Mic, Sparkles } from "lucide-react";

interface VoiceHeaderProps {
  organisationName?: string;
  moduleName?: string;
  listening: boolean;
}

const VoiceHeader: React.FC<VoiceHeaderProps> = ({
  organisationName,
  moduleName,
  listening,
}) => {
  return (
    <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-blue-700 to-cyan-600 px-3 py-2 sm:px-4 sm:py-3 lg:px-5 lg:py-3">

      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-32 w-32 rounded-full bg-cyan-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -right-16 h-36 w-36 rounded-full bg-blue-900/20 blur-3xl" />

      <div className="relative flex items-center justify-between gap-2 sm:gap-3">

        {/* LEFT SECTION */}
        <div className="min-w-0 flex-1">

          <div className="flex items-center gap-2">

            {/* Icon */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 shadow-md backdrop-blur-sm sm:h-10 sm:w-10">
              <Sparkles className="h-5 w-5 text-white" />
            </div>

            {/* Title */}
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-wide text-white sm:text-base lg:text-lg">
                AI Voice Registration
              </h1>

              <p className="mt-0.5 truncate text-[9px] text-blue-100 sm:text-[10px] lg:text-xs">
                Speak naturally • Dynamic Registration • Face Verification
              </p>
            </div>

          </div>

          {/* ORGANIZATION AND MODULE BADGES */}
          {(organisationName || moduleName) && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">

              {organisationName && (
                <div className="max-w-[48%] rounded-full bg-white/10 px-2 py-1 backdrop-blur-sm">
                  <div className="flex min-w-0 items-center gap-1">
                    <span className="shrink-0 text-[8px] text-blue-100">
                      Organization:
                    </span>

                    <span className="truncate text-[9px] font-semibold text-white sm:text-[10px]">
                      {organisationName}
                    </span>
                  </div>
                </div>
              )}

              {moduleName && (
                <div className="max-w-[48%] rounded-full bg-white/10 px-2 py-1 backdrop-blur-sm">
                  <div className="flex min-w-0 items-center gap-1">
                    <span className="shrink-0 text-[8px] text-blue-100">
                      Module:
                    </span>

                    <span className="truncate text-[9px] font-semibold text-white sm:text-[10px]">
                      {moduleName}
                    </span>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* RIGHT SECTION — MICROPHONE */}
        <div className="flex shrink-0 items-center gap-2">

          {/* Status */}
          <div className="text-right">
            <div className="text-[10px] font-semibold text-white sm:text-xs lg:text-sm">
              {listening ? "Listening..." : "Ready"}
            </div>

            <div className="text-[8px] text-blue-100 sm:text-[9px] lg:text-[10px]">
              {listening ? "Answer current question" : "Waiting to start"}
            </div>
          </div>

          {/* Microphone */}
          <div
            className={`
              relative flex h-9 w-9 shrink-0 items-center justify-center
              rounded-full transition-all duration-300
              sm:h-10 sm:w-10
              ${
                listening
                  ? "bg-red-500 shadow-[0_0_18px_rgba(239,68,68,0.8)]"
                  : "bg-cyan-500 shadow-[0_0_15px_rgba(34,211,238,0.6)]"
              }
            `}
          >
            <Mic className="h-5 w-5 text-white" />

            {listening && (
              <>
                <span className="absolute inset-0 animate-ping rounded-full border-2 border-red-300" />

                <span className="absolute inset-1 rounded-full border border-red-200 animate-pulse" />
              </>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default VoiceHeader;
