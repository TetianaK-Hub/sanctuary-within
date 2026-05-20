import { hexagrams } from "./hexagrams";
import { useState, useEffect, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  const [stage, setStage] = useState("landing");

  const [lines, setLines] = useState([]);
  const [hexData, setHexData] = useState(null);
  const [visibleParts, setVisibleParts] = useState([]);
  const [isRevealing, setIsRevealing] = useState(false);
  const [showDeeperButton, setShowDeeperButton] = useState(false);
  const [showDeeperLayer, setShowDeeperLayer] = useState(false);
  const [visibleIntroLines, setVisibleIntroLines] = useState(0);
  const [showIntroButton, setShowIntroButton] = useState(false);
 
  

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const introLines = [
  "You are not here by accident.",
  "There is something you have been thinking about.",
  "Circling around...",
  "Returning to...",
  "You want a solution.",
  "You want reassurance.",
  "Or maybe you just want to feel that you are not walking blindly.",
  "This ritual helps you see the flow you are already standing in.",
  "If something in you feels quieter now, you can begin."
];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paid") === "true") {
      setStage("prep");
    }
  }, []);
  useEffect(() => {
  if (stage !== "landing") return;

  setVisibleIntroLines(0);
  setShowIntroButton(false);

  let i = 0;

  const interval = setInterval(() => {
    i++;
    setVisibleIntroLines(i);

    if (i >= introLines.length) {
      clearInterval(interval);

      setTimeout(() => {
        setShowIntroButton(true);
      }, 6000); // така ж пауза як між рядками
    }
  }, 6000);

  return () => clearInterval(interval);
}, [stage]);

  const playSound = () => {
    const audio = new Audio("/sound.mp3");
    audio.volume = 0.4;
    audio.play().catch(() => {});
  };

  const playHeartbeat = () => {
    const audio = new Audio("/heartbeat.mp3");
    audio.volume = 0.3;
    audio.play().catch(() => {});
  };

  const splitSentences = (text) =>
    text.match(/[^.!?]+[.!?]+/g) || [text];

  const startRitual = async () => {
    setStage("ritual");

    playHeartbeat();
    await sleep(1200);
    playSound();

    setLines([]);
    setHexData(null);
    setVisibleParts([]);
    setShowDeeperButton(false);
    setShowDeeperLayer(false);
    setIsRevealing(false);

    let temp = [];

    for (let i = 0; i < 6; i++) {
      await sleep(1600);
      const line = Math.round(Math.random());
      temp.push(line);
      setLines([...temp]);
    }

    await sleep(5000);
    setIsRevealing(true);
    await sleep(2500);

    const index = parseInt(temp.join(""), 2) % 64;
    const data = hexagrams[index];

    setHexData(data);
    setIsRevealing(false);


    await sleep(4000);

    const structured = [
      { title: "Current Process", text: data.process },
      { title: "What Is Growing", text: data.growth },
      { title: "What Not To Do", text: data.avoid },
    ];

    for (let block of structured) {
      setVisibleParts((prev) => [
        ...prev,
        { type: "title", value: block.title },
      ]);

      await sleep(1200);

      const sentences = splitSentences(block.text);

      for (let s of sentences) {
        setVisibleParts((prev) => [
          ...prev,
          { type: "text", value: s },
        ]);
        await sleep(2200);
      }

      await sleep(1200);
    }
    await sleep(1500);
    setShowDeeperButton(true);
  };
  useEffect(() => {
  if (showDeeperButton && deeperButtonRef.current) {
    setTimeout(() => {
      deeperButtonRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 400);
  }
}, [showDeeperButton]);
useEffect(() => {
  if (showDeeperLayer && deeperRef.current) {
    setTimeout(() => {
      deeperRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 200);
  }
}, [showDeeperLayer]);

  const drawLine = (type, y, index) => {
    const base = {
      strokeWidth: 6,
      strokeLinecap: "round",
      className: "hex-line",
      style: { animationDelay: `${index * 0.3}s` },
    };

    if (type === 1)
      return <line {...base} x1="10" y1={y} x2="340" y2={y} />;

    return (
      <>
        <line {...base} x1="10" y1={y} x2="150" y2={y} />
        <line {...base} x1="190" y1={y} x2="340" y2={y} />
      </>
    );
  };
  const deeperButtonRef = useRef(null);
  const deeperRef = useRef(null);

  return (
    <div className="sky">
      <div className="stars" />

      {/* 🌑 LANDING */}
      {stage === "landing" && (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div className="intro-text">
      {introLines.slice(0, visibleIntroLines).map((line, index) => (
        <p key={index} className="intro-line">
          {line}
        </p>
      ))}
    </div>

    {showIntroButton && (
      <button
        onClick={() =>
          window.location.href =
            "https://buy.stripe.com/fZu9AL6euaTSfMo22W1gs00"
        }
        className="start-button moon-text"
      >
        Enter for $1
      </button>
    )}
  </div>
)}

      {/* 🌙 PREPARATION */}
      {stage === "prep" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div className="intro-text">
            <p>Before you begin, take a moment to slow down.</p>
      <p>Sit quietly... Breathe...</p>
      <p>Let your attention turn inward.</p>
      <p>Do not ask the future for anything.</p>
      <p>Look at what has already begun, even if it has not yet become visible.</p>
      <p>Let the question grow quiet and clear.</p>
      <p>When you feel ready, begin the ritual.</p>
          </div>

          <button onClick={startRitual} className="start-button moon-text">
            Begin the Ritual
          </button>
        </div>
      )}

      {/* 🌌 RITUAL */}
{stage === "ritual" && (
  <>
    <div className="hex-section">
      {hexData && (
        <h2 className="hex-title">{hexData.name}</h2>
      )}

      <svg width="360" height="240">
        {lines.map((line, i) => {
          const y = 180 - i * 28;
          return <g key={i}>{drawLine(line, y, i)}</g>;
        })}
      </svg>
    </div>

    <div className="text-block">
      {visibleParts.map((item, i) =>
        item.type === "title" ? (
          <h3
            key={i}
            className={`section-title ${
              item.value.includes("Current Process")
                ? "title-process"
                : item.value === "What Is Growing"
                ? "title-growth"
                : item.value === "What Not To Do"
                ? "title-avoid"
                : ""
            }`}
          >
            {item.value}
          </h3>
        ) : (
          <span key={i} className="sentence">
            {item.value}&nbsp;&nbsp;
          </span>
        )
      )}
    </div>

    {showDeeperButton && !showDeeperLayer && (
      <button
  ref={deeperButtonRef}
  onClick={() => setShowDeeperLayer(true)}
  className="deeper-btn"
>
        Enter the Deeper Layer
      </button>
    )}

    {showDeeperLayer && (
      <div ref={deeperRef} className="deeper-layer deep-open">
        <p>{hexData.deep}</p>
        <p style={{ marginTop: "18px", opacity: 0.7 }}>
          This is a reflection of the current process. The choice always remains yours...
        </p>
      </div>
    )}
  </>
)}

  

      {/* 🌙 YOUR ORIGINAL STYLE (RESTORED) */}
      <style>{`
      .sky {
        position: fixed;
        inset: 0;
        background: radial-gradient(circle at 50% 20%, #1a2a4f 0%, #0d1630 40%, #070d1f 100%);
        animation: breathe 8s ease-in-out infinite;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        overflow-y: auto;
        font-family: "Cormorant Garamond", serif;
        color: #f6d77a;
        text-align: center;
        padding-top: 40px;
      }

      .stars {
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(2px 2px at 20% 30%, white, transparent),
          radial-gradient(1.5px 1.5px at 70% 80%, white, transparent),
          radial-gradient(1px 1px at 40% 60%, white, transparent);
        animation: twinkle 8s infinite alternate;
        pointer-events: none;
      }

      .start-button {
        padding: 14px 22px;
        border-radius: 12px;
        border: 2px solid rgba(255,215,120,0.4);
        background: transparent;
        cursor: pointer;
        font-size: 16px;
        letter-spacing: 1px;
      }

      .hex-title {
        font-size: 28px;
        margin-bottom: 10px;
        color: #e8f1ff;
        text-shadow:
          0 0 6px rgba(180,210,255,0.6),
          0 0 18px rgba(150,190,255,0.8),
          0 0 40px rgba(120,170,255,0.6);
        animation: fadeIn 3s ease forwards;
        letter-spacing: 3px;
      }
        .hex-line {
        stroke: #f6d77a;
        opacity: 0;
        animation:
          lineFade 1.5s ease forwards,
          glow 4s ease-in-out infinite alternate;
      }
      .deep-entrance {
       animation: sinkIn 1.8s ease-out forwards;
      }



      .intro-text {
        max-width: 1200px;
        width: 100%;
        margin-bottom: 40px;
        color: #e8f1ff;
        opacity: 0.9;
        line-height: 1.8;
        font-size: 27px;
        animation: fadeIn 3s ease forwards;
      }

      .intro-text p {
        margin-bottom: 12px;
      }

      .intro-line {
  opacity: 0;
  transform: translateY(8px);
  animation: fadeIn 2s ease forwards;
  margin-bottom: 18px;
}

      .section-title {
  margin-top: 18px;
  margin-bottom: 10px;
  color: #e8f1ff;
  text-shadow:
    0 0 6px rgba(180,210,255,0.6),
    0 0 18px rgba(150,190,255,0.8),
    0 0 40px rgba(120,170,255,0.6);
  animation: fadeIn 2s ease forwards;
  transition: all 0.6s ease;
}
html {
  scroll-behavior: smooth;
}
     .title-process {
  color: #e8f1ff;
  text-shadow:
    0 0 6px rgba(180,210,255,0.8),
    0 0 20px rgba(150,190,255,0.9);
}
    .title-growth {
  color: #bff7ff;
  text-shadow:
    0 0 10px rgba(80,220,255,0.6),
    0 0 30px rgba(60,255,240,0.4);
  transform: translateX(2px);
}
  .title-avoid {
  color: rgba(200,215,235,0.75);
  text-shadow:
    0 0 4px rgba(120,150,180,0.4);
  opacity: 0.85;
  letter-spacing: 0.5px;
}
  .section-title {
  transition: all 0.6s ease;
}


      .sentence {
  display: inline;
  opacity: 0;
  animation: fadeIn 1.8s ease forwards;
}

      .deeper-btn {

    position: relative;
  margin-bottom: 60px;
  margin-top: 30px;
  padding: 12px 20px;
  border-radius: 12px;
  border: 1px solid rgba(180,210,255,0.35);
  background: transparent;
  color: #e8f1ff;
  cursor: pointer;
  animation: fadeIn 2s ease forwards;
  text-shadow:
    0 0 6px rgba(180,210,255,0.6),
    0 0 18px rgba(150,190,255,0.7),
    0 0 40px rgba(120,170,255,0.5);
}

      .deeper-layer {
        margin-top: 30px;
        max-width: 700px;
        animation: fadeIn 3s ease forwards;
        color: #e8f1ff;
  text-shadow:
    0 0 6px rgba(180,210,255,0.5),
    0 0 18px rgba(150,190,255,0.6);
  line-height: 1.8;
  opacity: 0.9;
      }
  .deeper-layer p {
  margin-bottom: 12px;
}

      @keyframes breathe {
        0% { transform: scale(1); filter: brightness(1); }
        50% { transform: scale(1.02); filter: brightness(1.08); }
        100% { transform: scale(1); filter: brightness(1); }
      }

      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes twinkle {
        from { opacity: 0.4; }
        to { opacity: 1; }
      }

      @keyframes lineFade {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .title-top {
  transform: translateY(-18px);
}

  .text-block {
  margin-top: -45px;
  max-width: 800px;
  padding-bottom: 40px;
  overflow: visible;
}
  .hex-section {
  margin-top: 120px;
  margin-bottom: 20px;
}
  


      .moon-text {
        color: #e8f1ff;
        text-shadow:
          0 0 6px rgba(180,210,255,0.6),
          0 0 18px rgba(150,190,255,0.8),
          0 0 40px rgba(120,170,255,0.6);
      }
      `}</style>
      <Analytics />
    </div>
  );
}