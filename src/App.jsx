import { useState } from "react";
import { hexagrams } from "./hexagrams";

export default function App() {
  const [started, setStarted] = useState(false);
  const [lines, setLines] = useState([]);
  const [isRevealing, setIsRevealing] = useState(false);
  const [hexData, setHexData] = useState(null);
  const [visibleParts, setVisibleParts] = useState([]);
  const [showDeeperButton, setShowDeeperButton] = useState(false);
  const [showDeeperLayer, setShowDeeperLayer] = useState(false);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

  const splitSentences = (text) => {
    return text.match(/[^.!?]+[.!?]+/g) || [text];
  };

  const startRitual = async () => {
    playHeartbeat();   // ❤️ звук перед запуском

  await sleep(1200); // невелика пауза

  playSound();       // твій основний звук

    setStarted(true);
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

    // 🌙 longer sacred pause after title appears
    await sleep(4000);

    const structured = [
      { title: "Current Process", text: data.process },
      { title: "What Is Growing", text: data.growth },
      { title: "What Not To Do", text: data.avoid },
    ];

    for (let block of structured) {
      setVisibleParts((prev) => [...prev, { type: "title", value: block.title }]);
      await sleep(1200);

      const sentences = splitSentences(block.text);

      for (let s of sentences) {
        setVisibleParts((prev) => [...prev, { type: "text", value: s }]);
        await sleep(2200);
      }

      await sleep(1200);
    }

    await sleep(1500);
    setShowDeeperButton(true);
  };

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

  return (
    <div className="sky">
      <div className="stars" />

      {!started && (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>

    <div className="intro-text">
      <p>Before you begin, take a moment to slow down.</p>
      <p>Sit quietly... Breathe...</p>
      <p>Let your attention turn inward.</p>
      <p>Do not ask the future for anything. Look at what has already begun, even if it has not yet become visible.</p>
      <p>Let the question grow quiet and clear.</p>
      <p>When you feel ready, begin the ritual.</p>
    </div>

    <button
      onClick={startRitual}
      className="start-button moon-text"
      style={{
        padding: "14px 22px",
        borderRadius: "12px",
        border: "1px solid rgba(255,215,120,0.4)",
        background: "transparent",
        cursor: "pointer",
        fontSize: "16px",
        letterSpacing: "1px",
      }}
    >
      Begin the Ritual
    </button>

  </div>
)}

      {started && (
        <>
          {hexData && (
            <h2 className="hex-title">
              {hexData.name}
            </h2>
          )}

          <svg width="360" height="240">
            {lines.map((line, i) => {
              const y = 180 - i * 28;
              return <g key={i}>{drawLine(line, y, i)}</g>;
            })}
          </svg>

          
          <div className="text-block">
            {visibleParts.map((item, i) =>
              item.type === "title" ? (
                <h3 key={i} className="section-title">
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
              onClick={() => setShowDeeperLayer(true)}
              className="deeper-btn"
            >
              Enter the Deeper Layer
            </button>
          )}

          {showDeeperLayer && (
            <div className={`deeper-layer ${showDeeperLayer ? "deep-open" : ""}`}>
              <p>{hexData.deep}</p>
              <p style={{ marginTop: "18px", opacity: 0.7 }}>
                This is a reflection of the current process. The choice always remains yours...
              </p>
            </div>
          )}
        </>
      )}

      <style>{`
      .sky {
        position: fixed;
        inset: 0;
        background: radial-gradient(circle at 50% 20%, #1a2a4f 0%, #0d1630 40%, #070d1f 100%);
        animation: breathe 8s ease-in-out infinite;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        font-family: "Cormorant Garamond", serif;
        color: #f6d77a;
        text-align: center;
        padding: 20px;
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

      .section-title {
        margin-top: 24px;
        text-shadow: 0 0 6px rgba(255,215,120,0.6);
        animation: fadeIn 2s ease forwards;
      }

      .sentence {
        margin-top: 12px;
        opacity: 0;
  animation: fadeIn 1.8s ease forwards;
  display: inline;
      }

      .deeper-btn {
        margin-top: 30px;
        padding: 12px 20px;
        border-radius: 12px;
        border: 1px solid rgba(255,215,120,0.4);
        background: transparent;
        color: #f6d77a;
        cursor: pointer;
        animation: fadeIn 2s ease forwards;
      }

      .deeper-layer {
        margin-top: 30px;
        max-width: 600px;
        animation: fadeIn 3s ease forwards;
      }

      .deep-open {
        animation: screenReveal 1.8s ease-out forwards;
        transform-origin: bottom;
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
  max-width: 700px;
  margin-bottom: 40px;
  color: #e8f1ff;
  opacity: 0.9;
  line-height: 1.8;
  font-size: 27px;
  animation: fadeIn 3s ease forwards;
}

.intro-text p {
  margin-bottom: 18px;
}

      @keyframes glow {
        from { filter: drop-shadow(0 0 2px rgba(255,215,120,0.3)); }
        to { filter: drop-shadow(0 0 12px rgba(255,180,60,0.7)); }
      }

      @keyframes breathe {
  0%   { transform: scale(1); filter: brightness(1); }
  50%  { transform: scale(1.02); filter: brightness(1.08); }
  100% { transform: scale(1); filter: brightness(1); }
}

      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes screenReveal {
  0% {
    transform: translateY(80px) scaleY(0.92);
    opacity: 0;
    filter: blur(8px);
  }

  60% {
    transform: translateY(10px) scaleY(1);
    opacity: 1;
    filter: blur(0px);
  }

  100% {
    transform: translateY(0px);
  }
}

      @keyframes sinkIn {
  0% {
    opacity: 0;
    transform: translateY(-40px) scale(0.98);
    filter: blur(6px);
  }

  60% {
    opacity: 1;
    transform: translateY(6px) scale(1);
    filter: blur(0px);
  }

  100% {
    opacity: 1;
    transform: translateY(0px);
  }
}

      @keyframes lineFade {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes twinkle {
        from { opacity: 0.4; }
        to { opacity: 1; }
      }
      .moon-text {
        color: #e8f1ff;
        text-shadow:
          0 0 6px rgba(180,210,255,0.6),
          0 0 18px rgba(150,190,255,0.8),
          0 0 40px rgba(120,170,255,0.6);
      }
      button,
.section-title {
  color: #e8f1ff !important;
  text-shadow:
    0 0 6px rgba(180,210,255,0.6),
    0 0 18px rgba(150,190,255,0.8),
    0 0 40px rgba(120,170,255,0.6);
     } 
      `}</style>
    </div>
  );
}