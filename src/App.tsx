import { motion } from "framer-motion";
import CinematicCanvas from "./components/CinematicCanvas";
import Procession from "./components/Procession";

export default function App() {
  return (
    <main className="cinema-shell">
      <CinematicCanvas />

      <motion.section
        className="eid-reveal"
        initial={{ opacity: 0, y: 34, scale: 0.88, filter: "blur(14px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        transition={{ delay: 8.4, duration: 1.7, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Eid-ul-Adha greeting"
      >
        <div className="eid-aura" />
        <p className="eid-arabic" dir="rtl" lang="ar">
          عيد الأضحى مبارك
        </p>
        <p className="eid-english">Eid-ul-Adha Mubarak</p>
      </motion.section>

      <motion.div
        className="school-glassline"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.85, duration: 1.1, ease: "easeOut" }}
      >
        <span>Pioneers Pride Science School & College</span>
      </motion.div>

      <Procession />
      <div className="film-grain" aria-hidden="true" />
      <div className="letterbox letterbox-top" aria-hidden="true" />
      <div className="letterbox letterbox-bottom" aria-hidden="true" />
    </main>
  );
}
