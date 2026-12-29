import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, X } from "lucide-react";
import { contact } from "./contactConfig";
import styles from "./Modal.module.css";

export function ContactModal({ dismiss }: { dismiss: () => void }) {
  const [closing, setClosing] = useState(false);
  function close() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) dismiss();
    else setClosing(true);
  }

  const dialog = useRef<HTMLDialogElement>(null);
  const address = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [result, setResult] = useState<"idle" | "copied" | "manual">("idle");

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => {
      window.clearTimeout(timer.current);
      element.close();
    };
  }, []);

  async function copyEmail() {
    window.clearTimeout(timer.current);
    let copied = false;
    try {
      await navigator.clipboard.writeText(contact.email);
      copied = true;
    } catch {
      // Keep the selection inside the modal, including on insecure origins.
      const field = address.current;
      if (!field) return;
      field.focus();
      field.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        // Leave the address selected for manual copying.
      }
    }
    if (!dialog.current?.open) return;
    setResult(copied ? "copied" : "manual");
    if (copied) timer.current = window.setTimeout(() => setResult("idle"), 2400);
  }

  return (
    <dialog ref={dialog} data-closing={closing}
      onAnimationEnd={event => {
        if (closing && event.target === event.currentTarget && !event.pseudoElement) dismiss();
      }} className={styles.modal} aria-labelledby="conversation-title"
      aria-describedby="conversation-description"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.panel}>
        <div className={styles.top}>
          <span>SS. / INITIATE CONNECTION</span>
          <button type="button" aria-label="Close contact dialog" onClick={close}><X size={19}/></button>
        </div>
        <h3 id="conversation-title">Let&apos;s start a conversation.</h3>
        <p id="conversation-description">Have an internship or a project in mind? Tell me what you’re working on and where I could contribute.</p>
        <div className={styles.address}>
          <input ref={address} readOnly value={contact.email} aria-label="Email address"
            onFocus={event => event.currentTarget.select()}/>
          <button type="button" onClick={copyEmail} aria-live="polite">
            {result === "copied" ? <><Check size={15}/> Email copied</> : <><Copy size={15}/> Copy Email</>}
          </button>
        </div>
        <div role="status">{result === "manual" && "Copy the selected address using your device’s Copy command."}</div>
        <div className={styles.actions}>
          <a href={contact.gmail} target="_blank" rel="noopener noreferrer">Compose in Gmail <ArrowUpRight size={16}/></a>
          <a href={contact.mailto}>Open Default Email App <Mail size={16}/></a>
        </div>
        <div className={styles.social}>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
        <p className={styles.available}>Open to internships and collaborations.</p>
      </div>
    </dialog>
  );
}

