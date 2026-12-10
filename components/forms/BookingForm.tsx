"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/lib/validations/booking";
import { getBookingWhatsAppUrl } from "@/lib/whatsapp-form";
import { travelZones as defaultTravelZones, type TravelZone } from "@/data/travel-zones";
import { bookPageCopy } from "@/data/copy";
import { Button } from "@/components/ui/Button";
import { trackEvent, analyticsEvents } from "@/lib/analytics";
import { cn, formatPrice } from "@/lib/utils";
import { FormField, inputStyles } from "./FormField";
import { PayDepositButton } from "@/components/ui/PayDepositButton";
import { AvailabilityCalendar } from "@/components/ui/AvailabilityCalendar";
import { CalendarDays, CircleCheck, MapPin } from "lucide-react";
import { formatPhoneInput, normalizePhone, phoneProgress, toE164 } from "@/lib/validations/phone";
import { TurnstileWidget, readTurnstileToken } from "./TurnstileWidget";
import { FestiveConfetti, FestiveGreeting } from "@/components/ui/Festive";

interface BookingService {
  id: string;
  name: string;
  slug: string;
  priceFrom?: number;
}

interface BookingFormProps {
  className?: string;
  preselectedService?: string;
  preselectedDate?: string;
  preselectedTime?: string;
  blockedDates?: string[];
  travelZones?: TravelZone[];
  extraFaceDiscountPercent?: number;
  services?: BookingService[];
}

export function BookingForm({ className, preselectedService, preselectedDate, preselectedTime, blockedDates = [], travelZones: zonesProp, extraFaceDiscountPercent = 20, services = [] }: BookingFormProps) {
  const zones = zonesProp?.length ? zonesProp : defaultTravelZones;

  function getZoneFee(zoneId: string): number | null {
    const zone = zones.find((z) => z.id === zoneId);
    if (!zone || zone.fee === -1) return null;
    return zone.fee;
  }

  function getZoneLabel(zoneId: string): string {
    return zones.find((z) => z.id === zoneId)?.label ?? zoneId;
  }
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [step, setStep] = useState(1);
  const [showCalendar, setShowCalendar] = useState(!preselectedDate);
  const submittedData = useRef<BookingFormValues | null>(null);
  const sanityBookingId = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const hasStartedRef = useRef(false);

  // The confirmation is shorter than the form, so without this the page can stay
  // scrolled below it. Bring its top (message, greeting, confetti) into view.
  useEffect(() => {
    if (status === "success") {
      successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  function markFormStarted() {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    trackEvent(analyticsEvents.bookingFormStart, { location: "booking_page" });
  }

  const matchedService = preselectedService
    ? services.find((s) => s.slug === preselectedService)
    : undefined;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    trigger,
    getValues,
    setValue,
    watch,
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      numberOfFaces: 1,
      preferredTime: preselectedTime ?? "",
      message: "",
      service: matchedService?.name ?? "",
      eventDate: preselectedDate ?? "",
      travelZone: "",
      eventLocation: "",
      termsAccepted: false,
      phoneIsWhatsApp: false,
      whatsappNumber: "",
    },
  });

  const watchedDate = watch("eventDate");
  const watchedTime = watch("preferredTime");
  const watchedService = watch("service");
  const watchedZone = watch("travelZone");
  const watchedFaces = watch("numberOfFaces");
  const watchedPhoneIsWhatsApp = watch("phoneIsWhatsApp");
  const watchedPhone = watch("phone");
  const [showOtherWhatsApp, setShowOtherWhatsApp] = useState(false);

  const selectedService = useMemo(
    () => services.find((s) => s.name === watchedService),
    [watchedService]
  );

  const travelFee = useMemo(() => {
    if (!watchedZone) return null;
    return getZoneFee(watchedZone);
  }, [watchedZone]);

  const isQuoteOnly = watchedZone
    ? zones.find((z) => z.id === watchedZone)?.fee === -1
    : false;

  const discountRate = extraFaceDiscountPercent / 100;
  const faces = Math.max(1, watchedFaces || 1);

  const extraFacePrice = useMemo(() => {
    if (!selectedService?.priceFrom) return 0;
    return Math.round(selectedService.priceFrom * (1 - discountRate));
  }, [selectedService, discountRate]);

  const estimatedTotal = useMemo(() => {
    if (!selectedService?.priceFrom) return null;
    if (travelFee === null) return null;
    const facesTotal = selectedService.priceFrom + Math.max(0, faces - 1) * extraFacePrice;
    return facesTotal + travelFee;
  }, [selectedService, travelFee, faces, extraFacePrice]);

  const depositAmount = estimatedTotal ? Math.round(estimatedTotal * 0.5) : null;

  const step1Fields = ["name", "phone", "whatsappNumber", "service", "eventDate"] as const;

  async function goToStep2() {
    const valid = await trigger(step1Fields as unknown as (keyof BookingFormValues)[]);
    if (valid) {
      markFormStarted();
      trackEvent(analyticsEvents.bookingStep2, { location: "booking_page" });
      setStep(2);
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } else {
      setTimeout(() => {
        const firstError = formRef.current?.querySelector("[aria-invalid='true'], .border-red-400");
        if (firstError) (firstError as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }
  }

  async function onSubmit(data: BookingFormValues) {
    setStatus("loading");
    setErrorMsg("");

    const honeypotEl = document.getElementById("website_url") as HTMLInputElement | null;
    if (honeypotEl?.value) {
      setStatus("idle");
      return;
    }

    const zoneLabel = getZoneLabel(data.travelZone);
    const zoneFee = getZoneFee(data.travelZone);

    const payload = {
      name: data.name,
      phone: toE164(data.phone),
      phoneIsWhatsApp: data.phoneIsWhatsApp,
      whatsappNumber: !data.phoneIsWhatsApp && data.whatsappNumber?.trim() ? toE164(data.whatsappNumber) : undefined,
      service: data.service,
      eventDate: data.eventDate,
      location: data.eventLocation || zoneLabel,
      travelZone: data.travelZone,
      travelFee: zoneFee,
      faces: String(data.numberOfFaces),
      preferredTime: data.preferredTime,
      message: data.message,
      turnstileToken: readTurnstileToken(formRef.current),
    };

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error ?? "Something went wrong");
      }

      trackEvent(analyticsEvents.formSubmit, { location: "booking_page" });
      submittedData.current = data;
      sanityBookingId.current = resData.sanityBookingId ?? null;
      setStatus("success");
      reset();
      setStep(1);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Please try again");
    }
  }

  async function sendViaWhatsApp() {
    const valid = await trigger();
    if (!valid) return;
    const data = getValues();
    trackEvent(analyticsEvents.whatsappClick, { location: "booking_form" });
    trackEvent(analyticsEvents.bookingWhatsappSubmit, { location: "booking_page" });
    window.open(getBookingWhatsAppUrl(data, zones), "_blank", "noopener,noreferrer");

    const zoneLabel = getZoneLabel(data.travelZone);
    const zoneFee = getZoneFee(data.travelZone);
    const payload = {
      name: data.name,
      phone: toE164(data.phone),
      phoneIsWhatsApp: data.phoneIsWhatsApp,
      whatsappNumber: !data.phoneIsWhatsApp && data.whatsappNumber?.trim() ? toE164(data.whatsappNumber) : undefined,
      service: data.service,
      eventDate: data.eventDate,
      location: data.eventLocation || zoneLabel,
      travelZone: data.travelZone,
      travelFee: zoneFee,
      faces: String(data.numberOfFaces),
      preferredTime: data.preferredTime,
      message: data.message,
      turnstileToken: readTurnstileToken(formRef.current),
    };
    fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  if (status === "success") {
    const svc = services.find(
      (s) => s.name === submittedData.current?.service
    );
    const zone = submittedData.current?.travelZone;
    const fee = zone ? getZoneFee(zone) : null;
    const submittedFaces = Math.max(1, submittedData.current?.numberOfFaces || 1);
    const perExtraFace = svc?.priceFrom ? Math.round(svc.priceFrom * (1 - extraFaceDiscountPercent / 100)) : 0;
    const total = svc?.priceFrom && fee !== null
      ? svc.priceFrom + Math.max(0, submittedFaces - 1) * perExtraFace + fee
      : svc?.priceFrom ?? null;
    const deposit = total ? Math.round(total * 0.5) : null;
    const zoneIsQuote = zone
      ? zones.find((z) => z.id === zone)?.fee === -1
      : false;

    return (
      <div
        ref={successRef}
        className={cn(
          "relative scroll-mt-24 rounded-2xl border border-border bg-card p-8 md:p-10 text-center shadow-card",
          className
        )}
      >
        <FestiveConfetti />
        <div className="w-16 h-16 rounded-full bg-accent-rose/10 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl text-accent-rose" aria-hidden>✓</span>
        </div>
        <h3 className="font-display text-2xl text-text-primary">Booking received!</h3>
        <p className="mt-2 text-sm text-text-muted">
          We&apos;ll confirm your date and send next steps within 24 hours.
        </p>
        <FestiveGreeting />

        {zoneIsQuote ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-2">
            <p className="text-sm font-medium text-amber-800">
              Outside Lagos — custom quote
            </p>
            <p className="text-xs text-amber-700">
              We&apos;ll send you a full quote including travel and accommodation within 24 hours.
            </p>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-border bg-white p-5 space-y-4 text-left shadow-sm">
            {deposit && fee !== null && svc?.priceFrom && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Payment Summary</p>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">
                    {submittedFaces === 1 ? svc.name : `1st face — ${svc.name}`}
                  </span>
                  <span className="text-text-primary">{formatPrice(svc.priceFrom)}</span>
                </div>
                {submittedFaces > 1 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">
                      +{submittedFaces - 1} extra {submittedFaces - 1 === 1 ? "face" : "faces"}{" "}
                      <span className="text-green-600">({extraFaceDiscountPercent}% off)</span>
                    </span>
                    <span className="text-text-primary">{formatPrice((submittedFaces - 1) * perExtraFace)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Travel</span>
                  <span className={fee === 0 ? "text-green-600 font-medium" : "text-text-primary"}>
                    {fee === 0 ? "Free" : formatPrice(fee)}
                  </span>
                </div>
                <div className="border-t border-dashed border-border pt-2 flex justify-between text-sm font-semibold">
                  <span>Estimated Total</span>
                  <span>{formatPrice(total!)}</span>
                </div>
                <div className="bg-accent-rose/10 rounded-md px-3 py-2.5 flex justify-between items-center">
                  <span className="text-xs font-semibold text-accent-rose">50% Deposit Due Now</span>
                  <span className="text-lg font-bold text-accent-rose">{formatPrice(deposit)}</span>
                </div>
              </div>
            )}
            <p className="text-xs text-text-muted text-center">
              Pay the 50% deposit, or the full amount, to lock in your date
            </p>
            {deposit && submittedData.current ? (
              <PayDepositButton
                email={submittedData.current.email ?? ""}
                name={submittedData.current.name}
                service={svc!.name}
                depositAmount={deposit}
                fullAmount={total}
                eventDate={submittedData.current.eventDate}
                sanityBookingId={sanityBookingId.current}
                className="w-full"
              />
            ) : (
              <p className="text-xs text-text-muted italic text-center">
                Payment details will be included in your confirmation message.
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          className="mt-5 text-xs text-text-muted hover:text-accent-rose transition-colors"
          onClick={() => setStatus("idle")}
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(onSubmit)}
      onChange={markFormStarted}
      noValidate
      className={cn(
        "rounded-2xl border border-border bg-card p-5 md:p-8 shadow-card overflow-hidden scroll-mt-24 max-w-full",
        className
      )}
    >
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website_url">Website</label>
        <input type="text" id="website_url" name="website_url" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
            "bg-accent-rose text-white"
          )}>
            1
          </span>
          <span className="text-sm font-medium text-text-primary hidden sm:inline">Your Info</span>
        </div>
        <div className={cn(
          "flex-1 h-0.5 rounded-full transition-colors",
          step === 2 ? "bg-accent-rose" : "bg-border"
        )} />
        <div className="flex items-center gap-2">
          <span className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
            step === 2 ? "bg-accent-rose text-white" : "bg-bg-blush text-text-muted"
          )}>
            2
          </span>
          <span className="text-sm font-medium text-text-muted hidden sm:inline">Event Details</span>
        </div>
      </div>

      {/* Step 1: Personal info, date & service selection */}
      <div className={cn("space-y-5", step !== 1 && "hidden")}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField label="Name" htmlFor="name" error={errors.name?.message} required>
            <input
              id="name"
              {...register("name")}
              className={cn(inputStyles, errors.name && "border-red-400")}
              placeholder="Your name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
          </FormField>
          <FormField label="Phone Number" htmlFor="phone" error={errors.phone?.message} required>
            {(() => {
              const { onChange, ...phoneRest } = register("phone");
              return (
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  {...phoneRest}
                  onChange={(e) => {
                    const el = e.target;
                    // Format as they type, but only when typing at the end, so editing the
                    // middle of a number never throws the cursor to the end.
                    el.value = el.selectionStart === el.value.length ? formatPhoneInput(el.value) : el.value.replace(/[^\d+\s]/g, "");
                    onChange(e);
                  }}
                  className={cn(inputStyles, errors.phone && "border-red-400")}
                  placeholder="0801 234 5678"
                  aria-invalid={!!errors.phone}
                />
              );
            })()}
            {watchedPhone && !errors.phone && (() => {
              const r = phoneProgress(watchedPhone);
              if (r.state === "valid")
                return <p className="mt-1.5 text-xs font-medium text-accent-emerald" aria-live="polite">✓ {r.display}</p>;
              if (r.state === "incomplete")
                return <p className="mt-1.5 text-xs font-medium text-amber-700" aria-live="polite">{r.message}</p>;
              if (r.state === "invalid")
                return <p className="mt-1.5 text-xs font-medium text-red-700" aria-live="polite">{r.message}</p>;
              return null;
            })()}
          </FormField>
        </div>

        <div className="space-y-3 -mt-1">
          <label htmlFor="phoneIsWhatsApp" className="flex items-start gap-2.5 text-sm text-text-primary cursor-pointer">
            <input
              id="phoneIsWhatsApp"
              type="checkbox"
              {...register("phoneIsWhatsApp")}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-[var(--accent-rose)]"
            />
            <span>This phone number is on WhatsApp</span>
          </label>
          {!watchedPhoneIsWhatsApp &&
            (showOtherWhatsApp ? (
              <FormField label="WhatsApp number (optional)" htmlFor="whatsappNumber" error={errors.whatsappNumber?.message}>
                <input
                  id="whatsappNumber"
                  type="tel"
                  inputMode="tel"
                  {...register("whatsappNumber", {
                    onChange: (e) => {
                      const el = e.target as HTMLInputElement;
                      if (el.selectionStart === el.value.length) el.value = formatPhoneInput(el.value);
                    },
                  })}
                  className={cn(inputStyles, errors.whatsappNumber && "border-red-400")}
                  placeholder="0801 234 5678"
                  aria-invalid={!!errors.whatsappNumber}
                />
              </FormField>
            ) : (
              <button
                type="button"
                onClick={() => setShowOtherWhatsApp(true)}
                className="ml-[26px] text-xs font-medium text-accent-rose hover:underline"
              >
                Use a different WhatsApp number
              </button>
            ))}
        </div>

        <FormField label="Pick Your Date" htmlFor="eventDate" error={errors.eventDate?.message} required>
          <input type="hidden" {...register("eventDate")} />
          {!showCalendar && watchedDate ? (
            <div
              key={watchedDate}
              className="date-free relative text-accent-emerald rounded-xl border border-accent-emerald/30 bg-accent-emerald/5 p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-accent-emerald mb-0.5">
                  {watchedTime ? "Great, date & time are free" : "Great, that date is free"}
                </p>
                <p className="text-sm font-medium text-text-primary flex items-center gap-1.5">
                  <CircleCheck className="date-free-icon h-4 w-4 shrink-0 text-accent-emerald" aria-hidden />
                  {new Date(watchedDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </p>
                {watchedTime && (
                  <p className="text-xs text-text-muted mt-0.5 ml-5">{watchedTime}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowCalendar(true)}
                className="text-xs font-medium text-accent-rose hover:underline shrink-0 mt-0.5"
              >
                Change
              </button>
            </div>
          ) : (
            <>
              {!watchedDate && (
                <div className="mb-3 flex justify-center">
                  <p className="prompt-pulse relative inline-flex items-center gap-2 rounded-full bg-accent-rose/10 px-4 py-2 text-sm font-semibold text-accent-rose">
                    <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
                    Pick your date to get started
                  </p>
                </div>
              )}
            <AvailabilityCalendar
              blockedDates={blockedDates}
              selectedDate={watchedDate}
              onSelectDate={(date) => {
                markFormStarted();
                setValue("eventDate", date, { shouldValidate: true });
                setShowCalendar(false);
              }}
              selectedTime={watchedTime}
              onSelectTime={(time) => {
                markFormStarted();
                setValue("preferredTime", time);
              }}
            />
            </>
          )}
        </FormField>

        <FormField label="Service Needed" htmlFor="service" error={errors.service?.message} required>
          <select
            id="service"
            {...register("service")}
            className={cn(inputStyles, errors.service && "border-red-400")}
            aria-invalid={!!errors.service}
          >
            <option value="">Select a service</option>
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}{s.priceFrom ? ` — from ${formatPrice(s.priceFrom)}` : ""}
              </option>
            ))}
          </select>
        </FormField>

        <Button
          type="button"
          variant="primary"
          size="lg"
          className="w-full"
          onClick={goToStep2}
        >
          Continue
        </Button>
      </div>

      {/* Step 2: Event details & message */}
      <div className={cn("space-y-5", step !== 2 && "hidden")}>
        <FormField label="Event Area" htmlFor="travelZone" error={errors.travelZone?.message} required>
          <select
            id="travelZone"
            {...register("travelZone", {
              onChange: (e) => {
                const zone = zones.find((z) => z.id === e.target.value);
                if (zone) {
                  setValue("eventLocation", zone.label, { shouldValidate: true });
                }
              },
            })}
            className={cn(inputStyles, errors.travelZone && "border-red-400")}
            aria-invalid={!!errors.travelZone}
          >
            <option value="">Where is your event?</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.label}
                {zone.fee === 0 ? " — Travel included" : zone.fee === -1 ? " — Quote on request" : ` — +${formatPrice(zone.fee)} travel`}
              </option>
            ))}
          </select>
          <input type="hidden" {...register("eventLocation")} />
        </FormField>

        <FormField
          label="Number of Faces"
          htmlFor="numberOfFaces"
          error={errors.numberOfFaces?.message}
          required
        >
          <input
            id="numberOfFaces"
            type="number"
            min={1}
            {...register("numberOfFaces", { valueAsNumber: true })}
            className={cn(inputStyles, errors.numberOfFaces && "border-red-400")}
            aria-invalid={!!errors.numberOfFaces}
          />
        </FormField>

        {/* Travel fee indicator */}
        {watchedZone && isQuoteOnly && (
          <div className="rounded-xl p-4 flex items-start gap-3 border border-amber-200 bg-amber-50">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
            <div className="text-xs space-y-1">
              <p className="font-medium text-amber-800">Outside Lagos — custom quote</p>
              <p className="text-amber-700">
                We&apos;ll include travel and accommodation costs in your personalised quote.
              </p>
            </div>
          </div>
        )}

        {watchedZone && !isQuoteOnly && (
          <div className="rounded-xl border border-accent-rose/20 bg-accent-rose/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <MapPin className="w-4 h-4 shrink-0 text-accent-rose" />
              <span>{zones.find(z => z.id === watchedZone)?.areas.join(", ")}</span>
            </div>
            {selectedService?.priceFrom && travelFee !== null && (
              <div className="bg-white rounded-lg border border-border p-4 space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">
                    {faces === 1 ? selectedService.name : `1st face — ${selectedService.name}`}
                  </span>
                  <span className="text-text-primary font-medium">{formatPrice(selectedService.priceFrom)}</span>
                </div>
                {faces > 1 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">
                      +{faces - 1} extra {faces - 1 === 1 ? "face" : "faces"}{" "}
                      <span className="text-green-600">({extraFaceDiscountPercent}% off)</span>
                    </span>
                    <span className="text-text-primary font-medium">{formatPrice((faces - 1) * extraFacePrice)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Travel</span>
                  <span className={travelFee === 0 ? "text-green-600 font-medium" : "text-text-primary font-medium"}>
                    {travelFee === 0 ? "Free" : formatPrice(travelFee)}
                  </span>
                </div>
                <div className="border-t border-dashed border-border pt-2.5 flex justify-between text-sm font-bold">
                  <span className="text-text-primary">Estimated Total</span>
                  <span className="text-text-primary">{formatPrice(estimatedTotal!)}</span>
                </div>
                {depositAmount && (
                  <div className="bg-accent-rose/10 rounded-lg px-4 py-2.5 flex justify-between items-center">
                    <span className="text-sm font-semibold text-accent-rose">50% Deposit to Book</span>
                    <span className="text-lg font-bold text-accent-rose">{formatPrice(depositAmount)}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <FormField label="Message / Inspiration" htmlFor="message">
          <textarea
            id="message"
            rows={4}
            {...register("message")}
            className={cn(inputStyles, "resize-none")}
            placeholder="Share your vision, reference links, or inspiration..."
          />
        </FormField>

        <div>
          <label
            htmlFor="termsAccepted"
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-bg-blush/60 p-3.5 text-sm leading-relaxed text-text-muted"
          >
            <input
              id="termsAccepted"
              type="checkbox"
              {...register("termsAccepted")}
              aria-invalid={errors.termsAccepted ? "true" : "false"}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-border accent-[#c9553c]"
            />
            <span>
              I have read and agree to the{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent-rose underline underline-offset-2"
              >
                Terms of Service
              </a>
              , including the deposit, cancellation and refund rules.
            </span>
          </label>
          {errors.termsAccepted && (
            <p className="mt-1.5 text-sm text-red-600" role="alert">
              {errors.termsAccepted.message}
            </p>
          )}
        </div>

        {status === "error" && (
          <p className="text-sm text-red-600" role="alert">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <TurnstileWidget />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={status === "loading"}
          >
            {status === "loading" ? "Sending..." : bookPageCopy.form.submitCta}
          </Button>
          <Button
            type="button"
            variant="whatsapp"
            size="lg"
            className="w-full"
            onClick={sendViaWhatsApp}
          >
            {bookPageCopy.form.whatsappCta}
          </Button>
          <button
            type="button"
            className="text-sm font-medium text-text-muted hover:text-accent-rose transition-colors py-2"
            onClick={() => {
              setStep(1);
              setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
            }}
          >
            ← Back to previous step
          </button>
        </div>
      </div>
    </form>
  );
}
