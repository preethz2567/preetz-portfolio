import React, { useEffect, useRef, useState } from "react";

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
          <label htmlFor="receiver" style={{ color: "#888", minWidth: 60 }}>To:</label>
          <input
            id="receiver"
            type="text"
            readOnly
            value="preethidurgaprasad@gmail.com"
            className="border-none shadow-none bg-transparent outline-none p-1 w-full"
            style={{ color: "var(--color-text-dark)" }}
          />
        </div>

        {/* From */}
        <div className="m-[2px] p-[10px] flex gap-2 text-[16px] items-center" style={fieldStyle}>
          <label htmlFor="email" style={{ color: "#888", minWidth: 60 }}>From:</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="border-none shadow-none bg-transparent outline-none p-1 w-full"
            style={{ color: "var(--color-text-dark)" }}
          />
        </div>

        {/* Subject */}
        <div className="m-[2px] p-[10px] flex gap-2 text-[16px] items-center" style={fieldStyle}>
          <label htmlFor="subject" style={{ color: "#888", minWidth: 60 }}>Subject:</label>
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

        <div className="flex justify-center m-2 p-2">
          <button
            type="submit"
            disabled={isLoading}
            className="flex justify-center items-center gap-2 px-6 py-1.5 text-sm disabled:opacity-60"
            style={{
              background: "var(--color-btn-face)",
              color: "var(--color-text-light)",
              border: "1px solid var(--color-border-dark)",
              cursor: "default",
            }}
          >
            {isLoading ? "Sending…" : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Mail;
