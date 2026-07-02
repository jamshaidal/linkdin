import { motion } from "framer-motion";

const walkers = [
  { src: "/assets/goat.png", alt: "Goat", className: "goat" },
  { src: "/assets/cow.png", alt: "Cow", className: "cow" },
  { src: "/assets/arab-guide.png", alt: "Guide", className: "guide" }
];

export default function Procession() {
  return (
    <motion.section
      className="procession-stage"
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 9.25, duration: 1.2, ease: "easeOut" }}
      aria-label="Eid procession"
    >
      <motion.div
        className="procession-track"
        animate={{ x: ["105vw", "-980px"] }}
        transition={{
          delay: 0.25,
          duration: 22,
          repeat: Infinity,
          repeatDelay: 1.1,
          ease: "linear"
        }}
      >
        <svg className="procession-rope" viewBox="0 0 620 130" aria-hidden="true">
          <path d="M430 78 C 365 64, 295 72, 215 78 S 95 88, 56 76" />
        </svg>
        {walkers.map((walker) => (
          <img
            key={walker.src}
            className={`walker ${walker.className}`}
            src={walker.src}
            alt={walker.alt}
            draggable="false"
          />
        ))}
        <div className="ground-shadow" aria-hidden="true" />
      </motion.div>
    </motion.section>
  );
}
