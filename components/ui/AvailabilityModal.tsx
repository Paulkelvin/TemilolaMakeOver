"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CircleCheck, X } from "lucide-react";
import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { Portal } from "./Portal";
import { useFocusTrap } from "@/lib/hooks/useFocusTrap";

interface AvailabilityModalProps {
  blockedDates: string[];
  open: boolean;
  onClose: () => void;
}

export function AvailabilityModal({
  blockedDates,
  open,
  onClose,
}: AvailabilityModalProps) {
  const [selectedDate, setSelectedDate] = useState<string>();
  const [selectedTime, setSelectedTime] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useFocusTrap(open, panelRef);

  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === overlayRef.current) onClose();
    },
    [onClose]
  );

  function continueBooking() {
    if (!selectedDate) return;
    onClose();
    const timeParam = selectedTime ? `&time=${encodeURIComponent(selectedTime)}` : "";
    router.push(`/book?date=${selectedDate}${timeParam}#booking-form`);
  }

  const whatsAppUrl = buildWhatsAppUrl({ intent: "availability" });

  if (!open) return null;

  return (
    <Portal>
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/40 modal-overlay-enter"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="availability-title"
        tabIndex={-1}
        className="relative w-full max-w-md bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-xl modal-panel-enter flex flex-col max-h-[92dvh] sm:max-h-[88dvh] outline-none"
      >
        {/* Fixed header */}
        <div className="shrink-0 px-5 pt-5 pb-3">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-bg-blush text-text-muted transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 id="availability-title" className="font-display text-xl text-text-primary mb-0.5 text-center">
            Check Availability
          </h3>
          {/* The one instruction people must follow, so it is the loudest thing under the
              title: a tinted pill with an icon and bold text. It changes to a green
              confirmation once a date is chosen, and pulses gently until then. */}
          <div className="mt-3 flex justify-center" aria-live="polite">
            {selectedDate ? (
              <p
                key={selectedDate}
                className="date-free relative inline-flex items-center gap-2 rounded-full bg-accent-emerald/10 px-4 py-2 text-sm font-semibold text-accent-emerald"
              >
                <CircleCheck className="date-free-icon h-4 w-4 shrink-0" aria-hidden />
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}{" "}
                is free. Tap Continue to book
              </p>
            ) : (
              <p className="prompt-pulse relative inline-flex items-center gap-2 rounded-full bg-accent-rose/10 px-4 py-2 text-sm font-semibold text-accent-rose">
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
                Pick your date to get started
              </p>
            )}
          </div>
        </div>

        {/* Scrollable calendar area — no visible scrollbar */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5" style={{ scrollbarWidth: "none" }}>
          <AvailabilityCalendar
            blockedDates={blockedDates}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            selectedTime={selectedTime}
            onSelectTime={setSelectedTime}
          />
        </div>

        {/* Fixed footer */}
        <div className="shrink-0 px-5 pb-5 pt-3">
          <button
            onClick={continueBooking}
            disabled={!selectedDate}
            className={cn(
              "w-full rounded-full py-3 font-medium text-sm transition-all duration-300",
              selectedDate
                ? "bg-accent-rose text-white hover:bg-accent-rose-dark shadow-md hover:shadow-lg"
                : "bg-bg-blush text-text-muted cursor-not-allowed"
            )}
          >
            {selectedDate ? "Continue Booking" : "Select a date to continue"}
          </button>
          <div className="mt-3 text-center">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#25D366] hover:underline"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Message us on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
    </Portal>
  );
}
