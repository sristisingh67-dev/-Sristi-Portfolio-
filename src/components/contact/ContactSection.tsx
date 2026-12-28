"use client";

import { navigateSection } from "../navigation/sections";
import { useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Playground } from "./Playground";
import { evaluate, type Assembly } from "./circuit";
import styles from "./Contact.module.css";

import { contact } from "./contactConfig";
import { ContactModal } from "./ContactModal";

export function ContactSection() {
  const [open, setOpen] = useState(false);
  const [board, setBoard] = useState<Assembly>({});
  const [closed, setClosed] = useState(false);
  const [revision, reset] = useState(0);
  const circuit = evaluate(board,closed);

  function update(next: Assembly) {
    setClosed(false);
    setBoard(next);
  }

  return (
    <section id="contact" tabIndex={-1} className={styles.contact} aria-labelledby="contact-title">
      <header>
        <span>05 — CONTACT</span>
        <span>OPEN TO OPPORTUNITIES</span>
      </header>
      <div className={styles.main}>
        <div className={styles.copy}>
          <span>Let&apos;s complete the circuit</span>
          <h2 id="contact-title">Make the<br/> <span>connection.</span></h2>
          <p>Good ideas begin with a conversation.</p>
          <p>I’m looking for internships and technical collaborations in software development, machine learning and electronics. Have a project in mind? Let’s talk.</p>
          <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={circuit.powered ? styles.active : undefined}>Say Hello <ArrowUpRight size={18} aria-hidden/></button>
        </div>
        <Playground paused={open} key={revision} {...circuit} board={board} setBoard={update}
          toggle={() => setClosed(value => !value)}
          reset={() => { update({}); reset(value => value+1); }}/>
      </div>
      <footer>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>Email ↗</button>
        <a href={contact.linkedin}>LinkedIn ↗</a>
        <a href={contact.github}>GitHub ↗</a>
        <a href="#home" onClick={navigateSection}>Back to top <ArrowUp size={14} aria-hidden/></a>
      </footer>
      {open && <ContactModal dismiss={() => setOpen(false)}/>}
    </section>
  );
}


