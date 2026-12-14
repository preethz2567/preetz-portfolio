import React, { useEffect, useRef, useState } from "react";

const RECIPIENT_EMAIL = "preethidurgaprasad@gmail.com";
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || "90f376fe-9b52-4317-adc1-8166f7370b7f";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Mail = ({ isMaximized }) => {
  const form = useRef(null);
  const toastTimer = useRef(null);
  const [notify, setNotify] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  const showToast = (content) => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    setNotification(content);
    setNotify(true);
    toastTimer.current = setTimeout(() => setNotify(false), 3500);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(RECIPIENT_EMAIL);
      showToast(
        <>
          <span style={{ color: "#4caf50" }}>&#10003;</span> Email copied!
        </>
      );
    } catch {
      showToast(
        <>
          <span style={{ color: "#e05555" }}>&#10006;</span> Copy failed
        </>
      );
    }
  };

  const handleOpenMailClient = () => {
    const input = form.current;
    const subject = input?.subject?.value?.trim() || "";
    const message = input?.message?.value?.trim() || "";
    const params = new URLSearchParams();
    if (subject) params.set("subject", subject);
    if (message) params.set("body", message);
    const query = params.toString();
    window.location.href = `mailto:${RECIPIENT_EMAIL}${query ? `?${query}` : ""}`;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const input = form.current;
    const email = input.email.value.trim();
    const subject = input.subject.value.trim();
    const message = input.message.value.trim();

    if (!EMAIL_REGEX.test(email)) {
      showToast(
        <>
          <span style={{ color: "#e05555" }}>&#10006;</span> Invalid Email
        </>
      );
      return;
    }

    if (!subject || !message) {
      showToast(
        <>
          <span style={{ color: "#e05555" }}>&#10006;</span> Please fill in all fields
        </>
      );
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          from_name: "Portfolio Contact",
          email,
          subject,
          message,
          botcheck: false,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data?.message || "Failed to send mail");
      }

      showToast(
        <>
          <span style={{ color: "#4caf50" }}>&#10003;</span> Mail Sent Successfully!
        </>
      );
      form.current.reset();
    } catch (error) {
      const msg =
        error?.name === "AbortError"
          ? "Request timed out. Please try again."
          : error?.message || "Failed to send mail. Please try again.";
      showToast(
        <>
          <span style={{ color: "#e05555" }}>&#10006;</span> {msg}
        </>
      );
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const fieldStyle = {
    background: "#fff",
    borderBottom: "1px solid var(--color-border-dark)",
    color: "var(--color-text-dark)",
  };

  const btnStyle = {
    background: "var(--color-btn-face)",
    color: "var(--color-text-light)",
    border: "1px solid var(--color-border-dark)",
    cursor: "default",
  };

  return (
    <div
      className="h-full"
      style={{ background: "var(--color-window-content)" }}
    >
      <form
        className={`flex flex-col gap-0 h-full w-full overflow-y-auto ${
          isMaximized ? "px-1" : ""
        }`}
        onSubmit={submitHandler}
        ref={form}
        noValidate
      >
        {/* Notification toast */}
        <div className="w-full flex justify-end pointer-events-none">
          <span
            className={`absolute m-3 px-4 py-2 text-sm transition-opacity ${
              notify ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background: "var(--color-window-chrome)",
              color: "var(--color-text-light)",
            }}
          >
            {notification}
          </span>
        </div>

        {/* To */}
        <div className="m-[2px] p-[10px] flex gap-2 text-[16px] items-center" style={fieldStyle}>
          <label htmlFor="receiver" style={{ color: "#888", minWidth: 72 }}>To:</label>
          <input
            id="receiver"
            type="text"
            readOnly
            value={RECIPIENT_EMAIL}
            className="border-none shadow-none bg-transparent outline-none p-1 w-full"
            style={{ color: "var(--color-text-dark)" }}
          />
          <button
            type="button"
            onClick={handleCopyEmail}
            className="px-2.5 py-0.5 text-xs shrink-0"
            style={btnStyle}
          >
            Copy
          </button>
        </div>

        {/* Reply-To */}
        <div className="m-[2px] p-[10px] flex gap-2 text-[16px] items-center" style={fieldStyle}>
          <label htmlFor="email" style={{ color: "#888", minWidth: 72 }}>Reply-To:</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="your@email.com"
            required
            className="border-none shadow-none bg-transparent outline-none p-1 w-full"
            style={{ color: "var(--color-text-dark)" }}
          />
        </div>

        {/* Subject */}
        <div className="m-[2px] p-[10px] flex gap-2 text-[16px] items-center" style={fieldStyle}>
          <label htmlFor="subject" style={{ color: "#888", minWidth: 72 }}>Subject:</label>
          <input
            id="subject"
            name="subject"
            type="text"
            required
            className="border-none shadow-none bg-transparent outline-none p-1 w-full"
            style={{ color: "var(--color-text-dark)" }}
          />
        </div>

        {/* Body */}
        <textarea
          name="message"
          id="message"
          placeholder="Your message…"
          required
          className="text-[14px] min-h-[40%] p-2 px-3 m-[2px] outline-none resize-none"
          style={{
            background: "#fff",
            borderBottom: "1px solid var(--color-border-dark)",
            color: "var(--color-text-dark)",
            flex: 1,
          }}
        />

        <div className="flex flex-wrap justify-center gap-3 m-2 p-2">
          <button
            type="submit"
            disabled={isLoading}
            className="flex justify-center items-center gap-2 px-6 py-1.5 text-sm disabled:opacity-60"
            style={btnStyle}
          >
            {isLoading ? "Sending…" : "Send"}
          </button>
          <button
            type="button"
            onClick={handleOpenMailClient}
            className="flex justify-center items-center gap-2 px-4 py-1.5 text-sm"
            style={btnStyle}
          >
            Open in Email App
          </button>
        </div>
      </form>
    </div>
  );
};

export default Mail;
