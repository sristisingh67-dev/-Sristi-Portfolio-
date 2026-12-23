import Image from "next/image";
import "./about.css";

const disciplines = [
  {
    title: "Engineering",
    text: "My studies connect electrical systems with computing. At NHPC, I saw how those connections work across an enterprise network.",
  },
  {
    title: "Development",
    text: "I build interactive websites and explore how artificial intelligence can help me make sense of data.",
  },
  {
    title: "Creativity",
    text: "I use typography, motion and space to guide the eye and give each interface its own character.",
  },
];

function AboutPortrait() {
  return (
    <figure className="about-portrait">
      <Image
        src="/assets/hero/id-photo.webp"
        alt="Portrait of Sristi Singh in a black blazer"
        width={480}
        height={480}
        unoptimized
      />
      <figcaption>
        <span>Sristi Singh</span>
        <span>ECE · TIET</span>
      </figcaption>
    </figure>
  );
}

function AboutIntroduction() {
  return (
    <div className="about-intro">
      <h3>More than just code.</h3>
      <div>
        <p>
          I&apos;m Sristi Singh, an Electrical and Computer Engineering student at
          Thapar Institute of Engineering &amp; Technology, exploring the
          intersection of technology, creativity and design.
        </p>
        <p>
          From developing interactive websites to exploring artificial
          intelligence and engineering systems, I enjoy turning ideas into
          meaningful experiences. My internship at NHPC introduced me to
          enterprise networking and real-world technology infrastructure.
        </p>
      </div>
    </div>
  );
}

export function AboutSection() {
  return (
    <section id="about" className="about-section" aria-labelledby="about-title">
      <div className="about-inner">
        <div className="about-kicker">
          <h2 id="about-title">03 — ABOUT ME</h2>
          <span>BEYOND THE SCREEN</span>
        </div>
        <div className="about-composition">
          <div className="about-lead">
            <p className="about-statement">
              <span>I THINK.</span>{" "}
              <span>I DESIGN.</span>{" "}
              <span>I BUILD.</span>
            </p>
            <p className="about-tagline">Driven by curiosity. Inspired by possibilities.</p>
            <AboutIntroduction />
          </div>
          <AboutPortrait />
        </div>
        <div className="about-disciplines">
          {disciplines.map(({ title, text }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
