// import React from "react";
// import {
//   Mic,
//   MicOff,
//   RotateCcw,
//   SkipForward,
//   CheckCircle,
//   Volume2,
// } from "lucide-react";

// type Field = {
//   field_key: string;
//   field_label: string;
//   is_required: boolean;
// };

// interface VoiceQuestionProps {
//   field: Field | null;
//   currentStep: number;
//   totalSteps: number;
//   transcript: string;
//   listening: boolean;
//   speaking: boolean;
//   processing: boolean;
//   categories?: string[];
//   onStartListening: () => void;
//   onRepeat: () => void;
//   onSkip: () => void;
//   onNext: () => void;
// }

// const VoiceQuestion: React.FC<VoiceQuestionProps> = ({
//   field,
//   currentStep,
//   totalSteps,
//   transcript,
//   listening,
//   speaking,
//   processing,
//   categories = [],
//   onStartListening,
//   onRepeat,
//   onSkip,
//   onNext,
// }) => {
//   if (!field) return null;

//   const progress = ((currentStep + 1) / totalSteps) * 100;

//   return (
//     <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
//       {/* HEADER */}
//       <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white p-4 sm:p-6 md:p-8">
//         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//           <div className="min-w-0">
//             <h2 className="text-lg sm:text-xl md:text-2xl font-bold">
//               AI Voice Assistant
//             </h2>
//             <p className="opacity-90 text-sm sm:text-base">
//               Answer the following question
//             </p>
//           </div>

//           <div className="text-left sm:text-right shrink-0">
//             <div className="text-xs sm:text-sm opacity-80">Step</div>
//             <div className="text-2xl sm:text-3xl font-bold">
//               {currentStep + 1}
//               <span className="text-sm sm:text-lg font-normal">
//                 /{totalSteps}
//               </span>
//             </div>
//           </div>
//         </div>

//         {/* PROGRESS */}
//         <div className="mt-4 sm:mt-5 h-2 sm:h-3 rounded-full bg-white/20 overflow-hidden">
//           <div
//             style={{ width: `${progress}%` }}
//             className="h-full bg-white transition-all duration-500"
//           />
//         </div>
//       </div>

//       {/* CONTENT */}
//       <div className="p-4 sm:p-6 md:p-10">
//         {/* QUESTION */}
//         <div className="text-center">
//           <div className="text-xs sm:text-sm text-gray-500 uppercase tracking-widest mb-2">
//             Current Question
//           </div>

//           <h1 className="text-xl sm:text-2xl md:text-4xl font-bold text-gray-800 break-words">
//             {field.field_label}
//           </h1>
//           {categories.length > 0 && (
//             <div className="mt-6">
//               <p className="text-sm text-gray-500 mb-3">Available Categories</p>

//               <div className="flex flex-wrap justify-center gap-3">
//                 {categories.map((category) => (
//                   <div
//                     key={category}
//                     className="
//             px-5 py-2
//             rounded-full
//             bg-blue-100
//             text-blue-700
//             font-semibold
//             border border-blue-200
//           "
//                   >
//                     {category}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {!field.is_required && (
//             <div className="mt-3 inline-flex px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs sm:text-sm">
//               Optional Field
//             </div>
//           )}
//         </div>

//         {/* SPEAKING */}
//         {speaking && (
//           <div className="mt-6 sm:mt-10 flex justify-center">
//             <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 rounded-full bg-blue-100 text-sm sm:text-base">
//               <Volume2
//                 size={18}
//                 className="sm:w-5 sm:h-5 text-blue-700 animate-pulse"
//               />
//               <span className="font-medium text-blue-700">
//                 AI is asking the question...
//               </span>
//             </div>
//           </div>
//         )}

//         {/* MIC */}
//         <div className="mt-8 sm:mt-12 flex justify-center">
//           <button
//             onClick={onStartListening}
//             disabled={listening || processing}
//             className={`relative h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40 rounded-full flex items-center justify-center transition-all duration-300 ${
//               listening
//                 ? "bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.6)]"
//                 : "bg-gradient-to-br from-blue-600 to-cyan-500 shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:scale-105"
//             }`}
//           >
//             {listening ? (
//               <>
//                 <Mic size={40} className="sm:w-14 sm:h-14 text-white" />
//                 <span className="absolute inset-0 rounded-full border-4 border-red-300 animate-ping" />
//                 <span className="absolute inset-3 rounded-full border-2 border-red-200 animate-ping delay-150" />
//               </>
//             ) : (
//               <Mic size={40} className="sm:w-14 sm:h-14 text-white" />
//             )}
//           </button>
//         </div>

//         {/* STATUS */}
//         <div className="mt-6 sm:mt-8 text-center">
//           {listening ? (
//             <div className="text-red-500 text-lg sm:text-xl font-bold">
//               🎤 Listening...
//             </div>
//           ) : (
//             <div className="text-gray-500 text-sm sm:text-lg">
//               Tap the microphone to answer
//             </div>
//           )}
//         </div>

//         {/* TRANSCRIPT */}
//         <div className="mt-6 sm:mt-10">
//           <div className="text-gray-500 mb-2 sm:mb-3 font-semibold text-sm sm:text-base">
//             Your Response
//           </div>

//           <div className="min-h-[90px] sm:min-h-[110px] rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 p-4 sm:p-6 text-base sm:text-xl break-words">
//             {transcript ? (
//               transcript
//             ) : (
//               <span className="text-gray-400">Waiting for your answer...</span>
//             )}
//           </div>
//         </div>

//         {/* BUTTONS */}
//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-10">
//           <button
//             onClick={onRepeat}
//             className="rounded-xl border border-gray-300 py-3 text-sm sm:text-base font-semibold hover:bg-gray-100 flex justify-center items-center gap-2"
//           >
//             <RotateCcw size={16} />
//             Repeat
//           </button>

//           <button
//             onClick={onSkip}
//             disabled={field.is_required}
//             className="rounded-xl border border-gray-300 py-3 text-sm sm:text-base font-semibold hover:bg-gray-100 disabled:opacity-40 flex justify-center items-center gap-2"
//           >
//             <SkipForward size={16} />
//             Skip
//           </button>

//           <button
//             onClick={onStartListening}
//             disabled={listening}
//             className="rounded-xl bg-blue-600 text-white py-3 text-sm sm:text-base font-semibold hover:bg-blue-700 flex justify-center items-center gap-2"
//           >
//             {listening ? (
//               <>
//                 <MicOff size={16} />
//                 Listening
//               </>
//             ) : (
//               <>
//                 <Mic size={16} />
//                 Listen
//               </>
//             )}
//           </button>

//           <button
//             onClick={onNext}
//             className="rounded-xl bg-green-600 text-white py-3 text-sm sm:text-base font-semibold hover:bg-green-700 flex justify-center items-center gap-2"
//           >
//             <CheckCircle size={16} />
//             Next
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VoiceQuestion;

import React from "react";
import {
  Mic,
  MicOff,
  RotateCcw,
  SkipForward,
  CheckCircle,
  Volume2,
} from "lucide-react";

type Field = {
  field_key: string;
  field_label: string;
  is_required: boolean;
};

interface VoiceQuestionProps {
  field: Field | null;
  currentStep: number;
  totalSteps: number;
  transcript: string;
  listening: boolean;
  speaking: boolean;
  processing: boolean;
  categories?: string[];
  onStartListening: () => void;
  onRepeat: () => void;
  onSkip: () => void;
  onNext: () => void;
}

const VoiceQuestion: React.FC<VoiceQuestionProps> = ({
  field,
  currentStep,
  totalSteps,
  transcript,
  listening,
  speaking,
  processing,
  categories = [],
  onStartListening,
  onRepeat,
  onSkip,
  onNext,
}) => {
  if (!field) return null;

  const progress =
    totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  return (
    // <div className="w-full overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
<div className="voice-question w-full overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-2 sm:px-4 sm:py-3 text-white">

        <div className="flex items-center justify-between gap-2">

          <div className="min-w-0">
            <h2 className="text-sm font-bold sm:text-base lg:text-lg">
              AI Voice Assistant
            </h2>

            <p className="text-[10px] opacity-90 sm:text-xs">
              Answer the following question
            </p>
          </div>

          <div className="shrink-0 text-right">
            <div className="text-[9px] opacity-80 sm:text-xs">
              Step
            </div>

            <div className="text-lg font-bold sm:text-xl">
              {currentStep + 1}
              <span className="text-xs font-normal sm:text-sm">
                /{totalSteps}
              </span>
            </div>
          </div>

        </div>

        {/* PROGRESS */}
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-white transition-all duration-500"
          />
        </div>

      </div>

      {/* CONTENT */}
      <div className="space-y-3 p-3 sm:space-y-4 sm:p-4 lg:p-5">

        {/* QUESTION */}
        <div className="text-center">

          <div className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-gray-500 sm:text-xs">
            Current Question
          </div>

          <h1 className="break-words text-base font-bold leading-tight text-gray-800 sm:text-xl lg:text-2xl">
            {field.field_label}
          </h1>

          {/* CATEGORIES */}
          {categories.length > 0 && (
            <div className="mt-2">

              <p className="mb-1 text-[10px] text-gray-500 sm:text-xs">
                Available Categories
              </p>

              <div className="flex flex-wrap justify-center gap-1.5">
                {categories.map((category) => (
                  <div
                    key={category}
                    className="rounded-full border border-blue-200 bg-blue-100 px-3 py-1 text-[10px] font-semibold text-blue-700 sm:text-xs"
                  >
                    {category}
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* OPTIONAL */}
          {!field.is_required && (
            <div className="mt-1 inline-flex rounded-full bg-yellow-100 px-2 py-1 text-[9px] text-yellow-700 sm:text-xs">
              Optional Field
            </div>
          )}

        </div>

        {/* SPEAKING STATUS */}
        {speaking && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2 rounded-full bg-blue-100 px-3 py-2 text-xs text-blue-700">
              <Volume2 size={16} className="animate-pulse" />
              <span className="font-medium">
                AI is asking the question...
              </span>
            </div>
          </div>
        )}

        {/* MICROPHONE */}
        <div className="flex justify-center">

          <button
            type="button"
            onClick={onStartListening}
            disabled={listening || processing}
            aria-label="Start voice response"
            className={`relative flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-70 sm:h-20 sm:w-20 ${
              listening
                ? "bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.6)]"
                : "bg-gradient-to-br from-blue-600 to-cyan-500 shadow-[0_0_18px_rgba(59,130,246,0.4)] hover:scale-105"
            }`}
          >

            <Mic size={28} className="text-white sm:h-9 sm:w-9" />

            {listening && (
              <>
                <span className="absolute inset-0 animate-ping rounded-full border-2 border-red-300" />

                <span className="absolute inset-2 animate-pulse rounded-full border border-red-200" />
              </>
            )}

          </button>

        </div>

        {/* STATUS */}
        <div className="text-center">

          {listening ? (
            <div className="text-sm font-bold text-red-500 sm:text-base">
              🎤 Listening...
            </div>
          ) : processing ? (
            <div className="text-xs font-semibold text-blue-600">
              Processing your response...
            </div>
          ) : (
            <div className="text-xs text-gray-500 sm:text-sm">
              Tap the microphone to answer
            </div>
          )}

        </div>

        {/* TRANSCRIPT */}
        <div>

          <div className="mb-1 text-xs font-semibold text-gray-600 sm:text-sm">
            Your Response
          </div>

          <div className="min-h-[48px] max-h-20 overflow-y-auto break-words rounded-lg border border-dashed border-blue-200 bg-blue-50 p-2 text-xs text-gray-800 sm:min-h-[55px] sm:text-sm">
            {transcript ? (
              transcript
            ) : (
              <span className="text-gray-400">
                Waiting for your answer...
              </span>
            )}
          </div>

        </div>

        {/* ACTION BUTTONS */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">

          <button
            type="button"
            onClick={onRepeat}
            disabled={processing}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 sm:py-2.5 sm:text-sm"
          >
            <RotateCcw size={14} />
            Repeat
          </button>

          <button
            type="button"
            onClick={onSkip}
            disabled={field.is_required || processing}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 sm:py-2.5 sm:text-sm"
          >
            <SkipForward size={14} />
            Skip
          </button>

          <button
            type="button"
            onClick={onStartListening}
            disabled={listening || processing}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 sm:py-2.5 sm:text-sm"
          >
            {listening ? (
              <>
                <MicOff size={14} />
                Listening
              </>
            ) : (
              <>
                <Mic size={14} />
                Listen
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={processing}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-green-600 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50 sm:py-2.5 sm:text-sm"
          >
            <CheckCircle size={14} />
            Next
          </button>

        </div>

      </div>
    </div>
  );
};

export default VoiceQuestion;
