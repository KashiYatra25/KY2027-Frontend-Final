"use client";

import { memo, useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { SubEvent } from "@/lib/api/helper/types";
import { useEventRegisterIndividual, useCancelRegistration } from "@/lib/api/hooks";
import { TeamSelectorModal } from "./TeamSelectorModal";
import { Loader2, Users, Clock, Sparkles, ChevronRight, X, AlertTriangle } from "lucide-react";

// ═══════════════════════════════════════════════════════════════════
// TYPE BADGE CONFIG
// ═══════════════════════════════════════════════════════════════════

const TYPE_CONFIG = {
  individual: {
    label: "Individual",
    gradient: "linear-gradient(135deg, #FF1493 0%, #DB2777 100%)",
    glow: "rgba(255, 20, 147, 0.4)",
    textColor: "#FDF6E3",
  },
  duo: {
    label: "Duo",
    gradient: "linear-gradient(135deg, #00D4FF 0%, #0EA5E9 100%)",
    glow: "rgba(0, 212, 255, 0.4)",
    textColor: "#FDF6E3",
  },
  team: {
    label: "Team",
    gradient: "linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)",
    glow: "rgba(168, 85, 247, 0.4)",
    textColor: "#FDF6E3",
  },
};

// ═══════════════════════════════════════════════════════════════════
// SUB-EVENT CARD COMPONENT - FESTIVE DESIGN
// ═══════════════════════════════════════════════════════════════════

interface SubEventCardProps {
  event: SubEvent;
  categoryColor: string;
  index: number;
  eventSlug?: string;
  isRegistered?: boolean;
  onRegistrationSuccess?: () => void;
  canRegister?: boolean;
}

export const SubEventCard = memo(function SubEventCard({
  event,
  categoryColor,
  index,
  eventSlug,
  isRegistered = false,
  onRegistrationSuccess,
  canRegister = true,
}: SubEventCardProps) {
  const typeConfig = TYPE_CONFIG[event.type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.individual;

  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const hasCalledSuccessRef = useRef(false);
  const router = useRouter();

  // Debug: log what we're receiving
  console.log("SubEventCard event:", {
    id: event.id,
    slug: event.slug,
    eventSlugProp: eventSlug,
    name: event.name,
  });

  const slug = event.slug ?? eventSlug ?? event.id;

  const {
    register: registerIndividual,
    isRegistering,
    isSuccess,
    isError,
    errorMessage,
    reset,
  } = useEventRegisterIndividual(slug);

  const {
    cancel,
    isCancelling,
    isSuccess: isCancelSuccess,
    isError: isCancelError,
    errorMessage: cancelErrorMessage,
    reset: resetCancel,
  } = useCancelRegistration();

  useEffect(() => {
    if (isSuccess && !hasCalledSuccessRef.current) {
      hasCalledSuccessRef.current = true;
      onRegistrationSuccess?.();
    }
  }, [isSuccess, onRegistrationSuccess]);

  useEffect(() => {
    if (!isSuccess) {
      hasCalledSuccessRef.current = false;
    }
  }, [isSuccess]);

  // Handle cancel success - refetch registrations
  useEffect(() => {
    if (isCancelSuccess) {
      setShowCancelConfirm(false);
      onRegistrationSuccess?.(); // This will refetch registrations
    }
  }, [isCancelSuccess, onRegistrationSuccess]);

  const handleRegisterClick = useCallback(() => {
    if (!event.registrationOpen || isRegistered) return;

    // No pass yet → send the user to the passes page to buy one first.
    if (!canRegister) {
      router.push("/passes");
      return;
    }

    if (event.type === "team" || event.type === "duo") {
      setShowTeamModal(true);
      return;
    }

    registerIndividual();
  }, [event.registrationOpen, event.type, isRegistered, canRegister, registerIndividual, router]);

  const handleTeamRegisterSuccess = useCallback(() => {
    setShowTeamModal(false);
    onRegistrationSuccess?.();
  }, [onRegistrationSuccess]);

  const handleRegisteredClick = useCallback(() => {
    if (isRegistered) {
      setShowCancelConfirm(true);
    }
  }, [isRegistered]);

  const handleConfirmCancel = useCallback(() => {
    cancel(slug);
  }, [cancel, slug]);

  const handleDismissCancel = useCallback(() => {
    setShowCancelConfirm(false);
    resetCancel();
  }, [resetCancel]);

  const showAsRegistered = isRegistered || isSuccess;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
        className="group relative flex h-full flex-col"
      >
        {/* Card Container - uses flex to maintain equal heights */}
        <div
          className="relative flex flex-1 flex-col overflow-hidden rounded-2xl transition-all duration-500 sm:hover:-translate-y-2 sm:hover:scale-[1.02]"
          style={{
            background: `linear-gradient(160deg, 
              hsl(from ${categoryColor} h s 12% / 0.95) 0%,
              hsl(from ${categoryColor} h s 6% / 0.98) 40%,
              hsl(from ${categoryColor} h s 8% / 0.95) 100%
            )`,
            border: `2px solid ${categoryColor}35`,
            boxShadow: `
              0 10px 40px rgba(0,0,0,0.4),
              0 0 0 1px ${categoryColor}10,
              inset 0 1px 0 ${categoryColor}15
            `,
          }}
        >
          {/* Outer glow on hover - wraps the card */}
          <div
            className="pointer-events-none absolute -inset-[2px] rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background: `linear-gradient(135deg, ${categoryColor}60, ${categoryColor}30)`,
              filter: "blur(8px)",
              zIndex: -1,
            }}
          />

          {/* Ornate top border */}
          <div
            className="absolute top-0 right-0 left-0 h-1"
            style={{
              background: `linear-gradient(90deg, transparent 10%, ${categoryColor} 50%, transparent 90%)`,
            }}
          />

          {/* Hover glow effect - inner */}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background: `
                radial-gradient(ellipse at 50% 0%, ${categoryColor}30 0%, transparent 50%),
                radial-gradient(ellipse at 50% 100%, ${categoryColor}15 0%, transparent 40%)
              `,
            }}
          />

          {/* Border glow on hover */}
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              boxShadow: `
                0 0 30px ${categoryColor}40,
                0 0 60px ${categoryColor}20,
                inset 0 0 20px ${categoryColor}10
              `,
            }}
          />

          {/* Corner ornaments */}
          <div
            className="group-hover:border-opacity-80 absolute top-2.5 left-2.5 h-4 w-4 rounded-tl border-t-2 border-l-2 transition-colors duration-300"
            style={{ borderColor: `${categoryColor}50` }}
          />
          <div
            className="group-hover:border-opacity-80 absolute top-2.5 right-2.5 h-4 w-4 rounded-tr border-t-2 border-r-2 transition-colors duration-300"
            style={{ borderColor: `${categoryColor}50` }}
          />
          <div
            className="group-hover:border-opacity-80 absolute bottom-2.5 left-2.5 h-4 w-4 rounded-bl border-b-2 border-l-2 transition-colors duration-300"
            style={{ borderColor: `${categoryColor}50` }}
          />
          <div
            className="group-hover:border-opacity-80 absolute right-2.5 bottom-2.5 h-4 w-4 rounded-br border-r-2 border-b-2 transition-colors duration-300"
            style={{ borderColor: `${categoryColor}50` }}
          />

          {/* Content - flex-1 to fill available space */}
          <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-3">
              {/* Event name */}
              <h3
                className="text-xl font-bold italic sm:text-2xl"
                style={{
                  fontFamily: "Georgia, serif",
                  color: "#FDF6E3",
                  textShadow: `0 0 20px ${categoryColor}40, 0 2px 4px rgba(0,0,0,0.3)`,
                }}
              >
                {event.name}
              </h3>

              {/* Type badge */}
              <span
                className="flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-bold tracking-wider uppercase"
                style={{
                  background: typeConfig.gradient,
                  color: typeConfig.textColor,
                  boxShadow: `0 0 15px ${typeConfig.glow}`,
                }}
              >
                {typeConfig.label}
              </span>
            </div>

            {/* Decorative divider */}
            <div className="mb-4 flex items-center gap-2">
              <div
                className="h-px flex-1"
                style={{ background: `linear-gradient(90deg, ${categoryColor}60, transparent)` }}
              />
              <Sparkles className="h-3.5 w-3.5" style={{ color: `${categoryColor}80` }} />
              <div
                className="h-px flex-1"
                style={{ background: `linear-gradient(90deg, transparent, ${categoryColor}60)` }}
              />
            </div>

            {/* Tagline */}
            <p
              className="mb-3 text-sm font-semibold italic"
              style={{
                fontFamily: "Georgia, serif",
                color: categoryColor,
                textShadow: `0 0 15px ${categoryColor}30`,
              }}
            >
              {event.tagline}
            </p>

            {/* Description - flex-1 to push button to bottom */}
            <p
              className="mb-4 flex-1 text-sm leading-relaxed"
              style={{ color: "rgba(255,255,255,0.7)" }}
            >
              {event.description}
            </p>

            {/* Team size badge - positioned above button */}
            {event.teamSize && (
              <div
                className="mb-4 inline-flex items-center gap-2 self-start rounded-lg px-3 py-2"
                style={{
                  background: `${categoryColor}15`,
                  border: `1px solid ${categoryColor}30`,
                }}
              >
                <Users className="h-4 w-4" style={{ color: categoryColor }} />
                <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.8)" }}>
                  Team Size: <span style={{ color: categoryColor }}>{event.teamSize}</span>
                </span>
              </div>
            )}

            {/* Error message */}
            {isError && (
              <div
                className="mb-4 rounded-lg px-3 py-2 text-xs"
                style={{
                  background: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#fca5a5",
                }}
              >
                {errorMessage}
                <button
                  onClick={() => reset()}
                  className="ml-2 underline transition-colors hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Cancel confirmation dialog */}
            <AnimatePresence>
              {showCancelConfirm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 overflow-hidden rounded-lg"
                  style={{
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                  }}
                >
                  <div className="p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-amber-200">Cancel registration?</p>
                        <p className="mt-1 text-xs text-amber-200/70">
                          This will remove your registration from {event.name}.
                        </p>
                        {isCancelError && (
                          <p className="mt-2 text-xs text-red-400">{cancelErrorMessage}</p>
                        )}
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={handleConfirmCancel}
                            disabled={isCancelling}
                            className="flex items-center gap-1.5 rounded-md bg-red-500/20 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/30 disabled:opacity-50"
                          >
                            {isCancelling ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Cancelling...
                              </>
                            ) : (
                              <>
                                <X className="h-3 w-3" />
                                Yes, cancel
                              </>
                            )}
                          </button>
                          <button
                            onClick={handleDismissCancel}
                            disabled={isCancelling}
                            className="rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:bg-white/20 disabled:opacity-50"
                          >
                            Keep registration
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Register button - always at bottom due to flex */}
            <motion.button
              whileHover={
                !showAsRegistered && event.registrationOpen && canRegister
                  ? { scale: 1.02 }
                  : showAsRegistered
                    ? { scale: 1.01 }
                    : undefined
              }
              whileTap={
                !showAsRegistered && event.registrationOpen && canRegister
                  ? { scale: 0.98 }
                  : showAsRegistered
                    ? { scale: 0.98 }
                    : undefined
              }
              onClick={showAsRegistered ? handleRegisteredClick : handleRegisterClick}
              disabled={(!event.registrationOpen && !showAsRegistered) || isRegistering}
              className="group/btn relative mt-auto w-full overflow-hidden rounded-xl py-3.5 text-sm font-bold tracking-wider uppercase transition-all duration-300"
              style={{
                background: "transparent",
                border: showAsRegistered
                  ? "2px solid #166534"
                  : !event.registrationOpen || !canRegister
                    ? "2px solid rgba(100,100,100,0.4)"
                    : `2px solid ${categoryColor}`,
                color: showAsRegistered
                  ? "#22c55e"
                  : !event.registrationOpen || !canRegister
                    ? "rgba(255,255,255,0.4)"
                    : categoryColor,
                boxShadow:
                  event.registrationOpen && canRegister && !showAsRegistered
                    ? `0 0 20px ${categoryColor}25`
                    : showAsRegistered
                      ? "0 0 15px rgba(34, 197, 94, 0.15)"
                      : "none",
                cursor: showAsRegistered
                  ? "pointer"
                  : !event.registrationOpen
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {/* Shimmer effect */}
              {event.registrationOpen && canRegister && !showAsRegistered && !isRegistering && (
                <div
                  className="absolute inset-0 -translate-x-full transition-transform duration-700 group-hover/btn:translate-x-full"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)",
                  }}
                />
              )}

              {/* Button content */}
              <span className="relative flex items-center justify-center gap-2">
                {showAsRegistered ? (
                  <span className="flex items-center gap-2">
                    {/* Show checkmark normally, X on hover */}
                    <span className="flex items-center gap-2 group-hover/btn:hidden">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      Registered
                    </span>
                    <span className="hidden items-center gap-2 text-red-400 group-hover/btn:flex">
                      <X className="h-5 w-5" />
                      Cancel Registration
                    </span>
                  </span>
                ) : isRegistering ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Registering...
                  </>
                ) : !event.registrationOpen ? (
                  <>
                    <Clock className="h-5 w-5" />
                    Coming Soon
                  </>
                ) : !canRegister ? (
                  "Get Access to Register"
                ) : (
                  <>
                    Register Now
                    <ChevronRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-1" />
                  </>
                )}
              </span>
            </motion.button>
          </div>

          {/* Bottom ornate line */}
          <div
            className="absolute right-0 bottom-0 left-0 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${categoryColor}30, transparent)`,
            }}
          />
        </div>
      </motion.div>

      {/* Team Selector Modal */}
      {showTeamModal && (
        <TeamSelectorModal
          isOpen={showTeamModal}
          onClose={() => setShowTeamModal(false)}
          onSuccess={handleTeamRegisterSuccess}
          eventSlug={slug}
          eventName={event.name}
          eventType={event.type as "team" | "duo"}
          minTeamSize={event.minTeamSize}
          maxTeamSize={event.maxTeamSize}
        />
      )}
    </>
  );
});
