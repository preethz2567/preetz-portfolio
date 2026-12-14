import React, { useEffect, useRef, useState } from "react";

const RECIPIENT_EMAIL = "preethidurgaprasad@gmail.com";

const Mail = ({ isMaximized }) => {
  const form = useRef(null);
  const toastTimer = useRef(null);
  const [notify, setNotify] = useState(false);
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

  const getValidatedFields = () => {
    const input = form.current;
    const subject = input.subject.value.trim();
    const message = input.message.value.trim();

    if (!subject || !message) {
      showToast(
        <>
          <span style={{ color: "#e05555" }}>&#10006;</span> Please fill in subject and message
        </>
      );
      return null;
    }

    return { subject, message };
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

  // Opens Gmail web compose directly in a new tab (avoids Windows mailto handler prompt)
  const submitHandler = (e) => {
    e.preventDefault();
    const fields = getValidatedFields();
    if (!fields) return;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      RECIPIENT_EMAIL
    )}&su=${encodeURIComponent(fields.subject)}&body=${encodeURIComponent(fields.message)}`;

    showToast(
      <>
        <span style={{ color: "#4caf50" }}>&#10003;</span> Opening Gmail…
      </>
    );
    window.open(gmailUrl, "_blank", "noopener,noreferrer");
  };

  const handleOpenMailClient = () => {
    const fields = getValidatedFields();
    if (!fields) return;

    const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      fields.subject
    )}&body=${encodeURIComponent(fields.message)}`;

    showToast(
      <>
        <span style={{ color: "#4caf50" }}>&#10003;</span> Opening email app…
      </>
    );
    window.location.href = mailtoUrl;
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
          <label htmlFor="receiver" style={{ color: "#888", minWidth: 64 }}>To:</label>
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

        {/* Subject */}
        <div className="m-[2px] p-[10px] flex gap-2 text-[16px] items-center" style={fieldStyle}>
          <label htmlFor="subject" style={{ color: "#888", minWidth: 64 }}>Subject:</label>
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
            className="flex justify-center items-center gap-2 px-5 py-1.5 text-sm"
            style={btnStyle}
          >
            Send via Gmail
          </button>
          <button
            type="button"
            onClick={handleOpenMailClient}
            className="flex justify-center items-center gap-2 px-4 py-1.5 text-sm"
            style={btnStyle}
          >
            Other Email App
          </button>
        </div>
      </form>
    </div>
  );
};

export default Mail;
