import { motion } from "framer-motion";

const ease = [0.25, 0.1, 0.25, 1];

export default function RevealSection({ id, className = "", children }) {
  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px 0px -80px 0px", amount: 0.15 }}
      transition={{ duration: 0.6, ease }}
    >
      {children}
    </motion.section>
  );
}
