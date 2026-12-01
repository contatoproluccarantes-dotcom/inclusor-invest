import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function AnalyzingScreen() {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50 px-4">
      <motion.div
        animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="mb-6"
      >
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accentBlue to-accentPurple flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-semibold text-center text-mText max-w-xs"
      >
        {t("Analisando os melhores investimentos pra você...")}
      </motion.p>
      <div className="flex gap-1 mt-5">
        {[0, 150, 300].map((d) => (
          <motion.span
            key={d}
            animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: d / 1000 }}
            className="w-2 h-2 bg-accentBlue rounded-full"
          />
        ))}
      </div>
    </div>
  );
}