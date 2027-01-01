/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { X, Download, CheckCircle2, AlertCircle, Loader2, FileText } from "lucide-react";

const RESUME_PDF_URL = "/assets/aistudio/Kartik_Bhatt_Resume_98c05804.pdf";
const RESUME_DOWNLOAD_NAME = "Kartik_Bhatt_Resume.pdf";
const EASE_DECEL = [0.22, 1, 0.36, 1] as const;
const EASE_EXIT = [0.4, 0, 1, 1] as const;
const SPRING_SNAPPY = { type: "spring" as const, stiffness: 420, damping: 28, mass: 0.7 };

interface ResumeDownloadModalProps {
  open: boolean;
  onClose: () => void;
  onDownloadTriggered?: () => void;
}

function triggerPdfDownload() {
  const link = document.createElement("a");
  link.href = RESUME_PDF_URL;
  link.download = RESUME_DOWNLOAD_NAME;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function ResumeDownloadModal({
  open,
  onClose,
  onDownloadTriggered,
}: ResumeDownloadModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [honey, setHoney] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const shouldReduceMotion = useReducedMotion();
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg("");
    if (status === "done") {
      // Allow re-opening cleanly on future clicks
      setStatus("idle");
      setName("");
      setEmail("");
      setCompany("");
    }
    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 140);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honey) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedCompany = company.trim();

    if (!trimmedName || !trimmedEmail) {
      setStatus("error");
      setErrorMsg("Please enter your name and email address to download.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setErrorMsg("");
    setStatus("submitting");

    const accessKey =
      (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim() ||
      "4b5b6b77-2cda-4754-95ce-0109203c5fda";

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const payloadDetails = [
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      `Company / Role: ${trimmedCompany || "Not provided"}`,
      `Downloaded At (IST): ${timestamp}`,
      `Referrer: ${document.referrer || "Direct visit"}`,
      `Page URL: ${window.location.href}`,
      `Browser: ${navigator.userAgent}`,
    ].join("\n");

    // Fire email tracking notification in parallel with PDF download so visitors are never blocked
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      triggerPdfDownload();
      onDownloadTriggered?.();

      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: trimmedName,
          email: trimmedEmail,
          message: payloadDetails,
          subject: trimmedCompany
            ? `Resume Downloaded by ${trimmedName} (${trimmedCompany})`
            : `Resume Downloaded by ${trimmedName}`,
          from_name: "Kartik Bhatt Portfolio — Resume Tracker",
          botcheck: "",
        }),
        signal: controller.signal,
      }).catch(() => {
        // Silent fallback so the PDF download still completes smoothly
      });
    } finally {
      window.clearTimeout(timeoutId);
      setStatus("done");
    }
  };

  const fieldClasses =
    "w-full rounded-xl bg-black/55 border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-white/25 outline-none transition-all duration-200 hover:border-[#D9FF00]/35 hover:bg-white/[0.03] focus:border-[#D9FF00]/80 focus:bg-[#D9FF00]/[0.04] focus:shadow-[0_0_20px_rgba(217,255,0,0.14),inset_0_0_0_1px_rgba(217,255,0,0.2)]";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_EXIT } }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          onClick={onClose}
          data-testid="resume-download-modal"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.16, ease: EASE_EXIT } }}
            transition={{ duration: 0.22, ease: EASE_DECEL }}
            className="relative w-full max-w-md bg-[#0c0c0c] border border-white/15 rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#D9FF00]/10 border border-[#D9FF00]/30 text-[#D9FF00] shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#D9FF00] uppercase mb-1">
                    Resume Download
                  </div>
                  <h2 id="resume-modal-title" className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-snug">
                    Get Kartik&apos;s Resume
                  </h2>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.08, rotate: 90 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                transition={{ duration: 0.2, ease: EASE_DECEL }}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="Close resume download dialog"
              >
                <X size={16} />
              </motion.button>
            </div>

            {/* Body */}
            <div className="pt-5">
              <AnimatePresence mode="wait">
                {status === "done" ? (
                  <motion.div
                    key="resume-done"
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: EASE_DECEL }}
                    className="flex flex-col items-center text-center py-4 gap-3.5"
                  >
                    <div className="p-3 rounded-2xl bg-[#D9FF00]/10 border border-[#D9FF00]/35 text-[#D9FF00]">
                      <CheckCircle2 size={28} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Download Started</h3>
                      <p className="text-xs text-white/60 mt-1.5 leading-relaxed max-w-xs">
                        Thanks, {name.trim().split(" ")[0] || "there"}! Your copy of Kartik Bhatt&apos;s resume is downloading now.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <a
                        href={RESUME_PDF_URL}
                        download={RESUME_DOWNLOAD_NAME}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D9FF00] text-black text-xs font-bold uppercase tracking-wider hover:bg-[#cbf000] transition-colors"
                      >
                        <Download size={13} />
                        <span>Download Again</span>
                      </a>
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-white/80 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="resume-form"
                    initial={shouldReduceMotion ? undefined : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-3.5"
                    noValidate
                    data-testid="resume-download-form"
                  >
                    <p className="text-xs text-white/55 leading-relaxed">
                      Share your details below and the PDF download will start right away.
                    </p>

                    <input
                      type="text"
                      name="_honey"
                      value={honey}
                      onChange={(e) => setHoney(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div>
                      <label
                        htmlFor="resume-name"
                        className="block text-[9px] font-mono font-bold tracking-[0.18em] text-white/45 uppercase mb-1.5"
                      >
                        Name <span className="text-[#D9FF00]">*</span>
                      </label>
                      <input
                        ref={nameInputRef}
                        id="resume-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        autoComplete="name"
                        className={fieldClasses}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="resume-email"
                        className="block text-[9px] font-mono font-bold tracking-[0.18em] text-white/45 uppercase mb-1.5"
                      >
                        Email Address <span className="text-[#D9FF00]">*</span>
                      </label>
                      <input
                        id="resume-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        autoComplete="email"
                        className={fieldClasses}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="resume-company"
                        className="block text-[9px] font-mono font-bold tracking-[0.18em] text-white/45 uppercase mb-1.5"
                      >
                        Company / Role <span className="text-white/25">(Optional)</span>
                      </label>
                      <input
                        id="resume-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="e.g. Recruiter at Microsoft"
                        autoComplete="organization"
                        className={fieldClasses}
                      />
                    </div>

                    {status === "error" && errorMsg && (
                      <div className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                        <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-300" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <motion.button
                      type="submit"
                      disabled={status === "submitting"}
                      whileHover={shouldReduceMotion || status === "submitting" ? undefined : { scale: 1.015 }}
                      whileTap={shouldReduceMotion || status === "submitting" ? undefined : { scale: 0.98 }}
                      transition={SPRING_SNAPPY}
                      className="w-full mt-2 bg-[#D9FF00] text-black hover:bg-[#cbf000] disabled:opacity-70 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(217,255,0,0.22)] hover:shadow-[0_0_28px_rgba(217,255,0,0.34)] transition-[background-color,box-shadow] cursor-pointer"
                    >
                      {status === "submitting" ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Starting Download...</span>
                        </>
                      ) : (
                        <>
                          <Download size={14} />
                          <span>Download Resume</span>
                        </>
                      )}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
