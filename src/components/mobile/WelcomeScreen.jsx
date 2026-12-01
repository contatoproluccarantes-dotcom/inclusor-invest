import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BookOpen, Headphones } from "lucide-react";
import { backend } from "@/api/client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const defaultSlides = [
  {
    heading: "Investir nunca foi\n tão simples.",
    body: "Não importa se é a sua primeira vez. Nossa IA cria um plano personalizado e explica tudo em linguagem simples.",
    image_url: "/brand/welcome-slide-1.png",
  },
  {
    heading: "Você não precisa ser\n rico para começar.",
    body: "Invista de acordo com a sua realidade, sem grandes valores iniciais e no seu próprio ritmo.",
    image_url: "",
  },
  {
    heading: "Agora seu dinheiro pode\n refletir seus valores.",
    body: "Invista somente em empresas e fundos que estão alinhados às causas que você acredita e contribuam para o planeta.",
    image_url: "/brand/welcome-slide-2.jpg",
  },
];

function AbstractBlobs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-[-60px] right-[-40px] w-72 h-72 rounded-full bg-purple-300/50 dark:bg-purple-500/20 blur-3xl" />
      <div className="absolute top-1/3 left-[-80px] w-64 h-64 rounded-full bg-violet-400/40 dark:bg-violet-600/15 blur-3xl" />
      <div className="absolute bottom-[-40px] right-1/4 w-56 h-56 rounded-full bg-fuchsia-300/30 dark:bg-fuchsia-600/10 blur-3xl" />
    </div>
  );
}

function Screen1Visual({ image_url }) {
  return (
    <div className="relative flex items-center justify-center w-full h-72 mb-8">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        {image_url ? (
          <img
            src={image_url}
            alt="Inclusor Invest"
            className="w-64 h-64 object-contain drop-shadow-2xl"
          />
        ) : (
          <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-[#7B2CBF] to-[#9D4EDD] flex items-center justify-center shadow-2xl">
            <span className="text-6xl font-bold text-white font-heading">i</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Screen2Visual({ image_url }) {
  const books = [
    { title: "Pai Rico,\nPai Pobre", author: "Robert Kiyosaki", gradient: "from-blue-600 to-indigo-800", rotate: "-rotate-6", pos: "left-6" },
    { title: "O Investidor\nInteligente", author: "Benjamin Graham", gradient: "from-violet-500 to-purple-700", rotate: "rotate-3", pos: "right-6" },
    { title: "Inclusor\nInvest", author: "Guia Completo", gradient: "from-[#7B2CBF] to-[#9D4EDD]", rotate: "rotate-0", pos: "center", z: "z-10" },
  ];
  return (
    <div className="relative flex items-end justify-center w-full h-72 mb-8">
      <AbstractBlobs />
      {image_url ? (
        <motion.img
          src={image_url}
          alt="Livros"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-56 h-56 object-contain drop-shadow-2xl"
        />
      ) : (
        <div className="relative w-56 h-56 flex items-end justify-center">
          {books.map((book, i) => (
            <motion.div
              key={i}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute w-36 h-48 rounded-xl shadow-2xl bg-gradient-to-br ${book.gradient} ${book.rotate} ${book.pos} ${book.z || ""} bottom-2`}
            >
              <div className="p-3 flex flex-col h-full justify-between">
                <div>
                  <p className="text-white text-[11px] font-bold leading-tight whitespace-pre-line">{book.title}</p>
                </div>
                <div className="w-8 h-0.5 bg-white/40 rounded-full" />
                <p className="text-white/70 text-[8px] font-medium">{book.author}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function Screen3Visual({ image_url }) {
  return (
    <div className="relative flex items-center justify-center w-full h-72 mb-8">
      <AbstractBlobs />
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        {image_url ? (
          <div className="w-40 h-52 rounded-3xl overflow-hidden shadow-2xl">
            <img
              src={image_url}
              alt="Pessoa com fones de ouvido"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#7B2CBF] to-[#9D4EDD] flex items-center justify-center shadow-2xl">
            <Headphones size={56} className="text-white/90" />
          </div>
        )}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="absolute -top-2 -right-6 w-11 h-11 rounded-xl bg-gradient-to-br from-violet-400 to-purple-600 shadow-xl flex items-center justify-center"
        >
          <BookOpen size={20} className="text-white" />
        </motion.div>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut", delay: 0.4 }}
          className="absolute -bottom-3 -left-5 w-10 h-10 rounded-lg bg-gradient-to-br from-fuchsia-400 to-violet-600 shadow-xl flex items-center justify-center"
        >
          <BookOpen size={16} className="text-white" />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function WelcomeScreen({ onContinue }) {
  const { t } = useTranslation();
  const [screen, setScreen] = useState(0);
  const [slides, setSlides] = useState(defaultSlides);
  const touchStart = useRef(0);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await backend.functions.invoke("getWelcomeContent", {});
        const c = res.data?.content;
        if (c) {
          setSlides([
            {
              heading: c.slide1_heading || defaultSlides[0].heading,
              body: c.slide1_body || defaultSlides[0].body,
              image_url: c.slide1_image_url || defaultSlides[0].image_url,
            },
            {
              heading: c.slide2_heading || defaultSlides[1].heading,
              body: c.slide2_body || defaultSlides[1].body,
              image_url: c.slide2_image_url || defaultSlides[1].image_url,
            },
            {
              heading: c.slide3_heading || defaultSlides[2].heading,
              body: c.slide3_body || defaultSlides[2].body,
              image_url: c.slide3_image_url || defaultSlides[2].image_url,
            },
          ]);
        }
      } catch (e) {
        console.error(e);
      }
    };
    load();
  }, []);

  const handleTouchStart = (e) => {
    touchStart.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (diff > 50 && screen < 2) setScreen(screen + 1);
    if (diff < -50 && screen > 0) setScreen(screen - 1);
  };

  const handleNext = () => {
    if (screen < 2) setScreen(screen + 1);
    else onContinue();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[99] flex flex-col bg-gradient-to-b from-[#F4F0F9] to-white dark:from-[#1a1520] dark:to-[#101415] lg:hidden"
    >
      <div className="flex-1 flex flex-col px-6 pt-16 pb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            {screen === 0 && <Screen1Visual image_url={slides[0].image_url} />}
            {screen === 1 && <Screen2Visual image_url={slides[1].image_url} />}
            {screen === 2 && <Screen3Visual image_url={slides[2].image_url} />}

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="text-[28px] font-extrabold text-black dark:text-mText font-heading leading-[1.15] tracking-tight whitespace-pre-line"
            >
              {slides[screen].heading}
            </motion.h1>

            {slides[screen].body && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="text-sm text-[#666666] dark:text-mTextMuted leading-relaxed mt-3 max-w-[300px]"
              >
                {slides[screen].body}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-2 pb-4">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setScreen(i)}
            className={`h-2 rounded-full transition-all ${i === screen ? "w-7 bg-[#7B2CBF]" : "w-2 bg-gray-300 dark:bg-gray-600"}`}
          />
        ))}
      </div>

      <div className="flex items-center justify-between px-6 pb-10 safe-bottom">
        <button
          onClick={onContinue}
          className="text-[#333333] dark:text-mTextMuted text-sm font-medium"
        >
          {t("Skip")}
        </button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleNext}
          className="w-14 h-14 rounded-full bg-[#7B2CBF] flex items-center justify-center shadow-xl shadow-purple-500/30"
        >
          <ArrowRight size={24} className="text-white" />
        </motion.button>
      </div>
    </motion.div>
  );
}