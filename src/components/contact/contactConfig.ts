const email = "sristisingh67@gmail.com";
const subject = "Let's Connect — Portfolio Inquiry";

export const contact = {
  email,
  linkedin: "https://www.linkedin.com/in/sristisingh25",
  github: "https://github.com/sristisingh67-dev",
  gmail: "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email),
  mailto: "mailto:" + email + "?subject=" + encodeURIComponent(subject).replaceAll("'", "%27"),
} as const;

