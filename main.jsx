import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@remotion/player";
import { SinkComposition } from "./composition.jsx";
const styles = {
  container: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "40px 20px"
  },
  header: {
    textAlign: "center",
    marginBottom: "40px"
  },
  h1: {
    fontSize: "48px",
    marginBottom: "10px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text"
  },
  subtitle: {
    fontSize: "18px",
    opacity: 0.8
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "30px",
    marginBottom: "30px"
  },
  card: {
    background: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)",
    borderRadius: "20px",
    padding: "30px",
    border: "1px solid rgba(255, 255, 255, 0.2)"
  },
  controlGroup: {
    marginBottom: "25px"
  },
  label: {
    display: "block",
    fontWeight: 600,
    marginBottom: "8px",
    fontSize: "14px",
    textTransform: "uppercase",
    letterSpacing: "1px",
    opacity: 0.9
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    background: "rgba(255, 255, 255, 0.15)",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    borderRadius: "10px",
    color: "white",
    fontSize: "16px",
    transition: "all 0.3s"
  },
  button: {
    width: "100%",
    padding: "16px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.3s",
    marginTop: "10px"
  },
  infoBox: {
    background: "rgba(102, 126, 234, 0.2)",
    borderLeft: "4px solid #667eea",
    padding: "15px",
    borderRadius: "8px",
    marginTop: "15px",
    fontSize: "14px",
    lineHeight: 1.6
  },
  chunkGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
    gap: "10px",
    marginTop: "15px"
  },
  chunkBox: {
    aspectRatio: "1",
    background: "rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    border: "2px solid transparent",
    transition: "all 0.3s",
    cursor: "pointer"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "15px",
    marginTop: "20px"
  },
  stat: {
    background: "rgba(255, 255, 255, 0.1)",
    padding: "15px",
    borderRadius: "10px",
    textAlign: "center"
  },
  statValue: {
    fontSize: "32px",
    fontWeight: 700,
    display: "block",
    marginBottom: "5px"
  },
  statLabel: {
    fontSize: "12px",
    opacity: 0.8,
    textTransform: "uppercase",
    letterSpacing: "1px"
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    marginTop: "20px",
    marginBottom: "10px",
    cursor: "pointer",
    fontSize: "14px",
    userSelect: "none"
  },
  checkbox: {
    width: "18px",
    height: "18px",
    cursor: "pointer",
    accentColor: "#667eea"
  },
  playerWrapper: {
    gridColumn: "1 / -1",
    background: "rgba(0, 0, 0, 0.3)",
    borderRadius: "20px",
    padding: "20px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    display: "flex",
    justifyContent: "center"
  },
  codeBlock: {
    background: "rgba(0, 0, 0, 0.5)",
    borderRadius: "12px",
    padding: "20px",
    fontFamily: "'Courier New', monospace",
    fontSize: "13px",
    lineHeight: 1.8,
    overflowX: "auto",
    marginTop: "20px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    whiteSpace: "pre-wrap"
  }
};
const App = () => {
  const [duration, setDuration] = useState(95);
  const [fps, setFps] = useState(30);
  const [strategy, setStrategy] = useState("auto");
  const [customFrames, setCustomFrames] = useState(120);
  const [customConcurrency, setCustomConcurrency] = useState(25);
  const [combineChunks, setCombineChunks] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [stats, setStats] = useState(() => {
    const frames = 95 * 30;
    const targetChunks = 25;
    const fpc = Math.ceil(frames / targetChunks);
    const cc = Math.ceil(frames / fpc);
    return { totalFrames: frames, chunkCount: cc, framesPerChunk: fpc };
  });
  const [renderStatus, setRenderStatus] = useState({});
  const [recording, setRecording] = useState(false);
  const playerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const audioDestRef = useRef(null);
  const audioElRef = useRef(null);
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "~" || e.key === "`") {
        setShowDebug((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const dest = ctx.createMediaStreamDestination();
    const audio = new Audio("/api - Sink Battle - Sonauto.ogg");
    audio.crossOrigin = "anonymous";
    audio.volume = 0.8;
    const source = ctx.createMediaElementSource(audio);
    source.connect(dest);
    audioCtxRef.current = ctx;
    audioDestRef.current = dest;
    audioElRef.current = audio;
    return () => {
      if (ctx.state !== "closed") ctx.close();
      audio.pause();
      audio.src = "";
    };
  }, []);
  useEffect(() => {
    const totalFrames = duration * fps;
    let framesPerChunk, chunkCount;
    if (strategy === "auto") {
      const targetChunks = 25;
      framesPerChunk = Math.ceil(totalFrames / targetChunks);
      chunkCount = Math.ceil(totalFrames / framesPerChunk);
    } else if (strategy === "frames") {
      framesPerChunk = customFrames;
      chunkCount = Math.ceil(totalFrames / framesPerChunk);
    } else {
      chunkCount = customConcurrency;
      framesPerChunk = Math.ceil(totalFrames / chunkCount);
    }
    setStats({ totalFrames, chunkCount, framesPerChunk });
    const newStatus = {};
    for (let i = 0; i < chunkCount; i++) newStatus[i] = "pending";
    setRenderStatus(newStatus);
  }, [duration, fps, strategy, customFrames, customConcurrency]);
  const recordChunk = async (chunkIndex) => {
    if (recording) return;
    setRecording(true);
    const startFrame = chunkIndex * stats.framesPerChunk;
    const endFrame = Math.min((chunkIndex + 1) * stats.framesPerChunk - 1, stats.totalFrames - 1);
    const durationFrames = endFrame - startFrame + 1;
    const durationMs = durationFrames / fps * 1e3;
    setRenderStatus((prev) => ({ ...prev, [chunkIndex]: "rendering" }));
    const canvas = document.querySelector("canvas");
    if (!canvas) {
      alert("Canvas not found! Wait for player to load.");
      setRecording(false);
      return;
    }
    const canvasStream = canvas.captureStream(fps);
    const audioStream = audioDestRef.current.stream;
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioStream.getAudioTracks()
    ]);
    const mediaRecorder = new MediaRecorder(combinedStream, { mimeType: "video/webm;codecs=vp9" });
    const chunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chunk-${chunkIndex + 1}_frames-${startFrame}-${endFrame}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setRenderStatus((prev) => ({ ...prev, [chunkIndex]: "complete" }));
      setRecording(false);
    };
    if (playerRef.current) {
      if (audioCtxRef.current?.state === "suspended") {
        await audioCtxRef.current.resume();
      }
      playerRef.current.seekTo(startFrame);
      if (audioElRef.current) {
        audioElRef.current.currentTime = startFrame / fps;
      }
      await new Promise((r) => setTimeout(r, 500));
      mediaRecorder.start();
      playerRef.current.play();
      if (audioElRef.current) audioElRef.current.play();
      setTimeout(() => {
        playerRef.current.pause();
        if (audioElRef.current) audioElRef.current.pause();
        mediaRecorder.stop();
      }, durationMs + 100);
    }
  };
  const renderCombinedVideo = async () => {
    if (recording) return;
    setRecording(true);
    const newStatus = {};
    for (let i = 0; i < stats.chunkCount; i++) newStatus[i] = "pending";
    setRenderStatus(newStatus);
    const canvas = document.querySelector("canvas");
    if (!canvas) {
      alert("Canvas not found! Wait for player to load.");
      setRecording(false);
      return;
    }
    const canvasStream = canvas.captureStream(fps);
    const audioStream = audioDestRef.current.stream;
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioStream.getAudioTracks()
    ]);
    const mediaRecorder = new MediaRecorder(combinedStream, { mimeType: "video/webm;codecs=vp9" });
    const chunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `combined_video_${duration}s.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setRecording(false);
      const finalStatus = {};
      for (let i = 0; i < stats.chunkCount; i++) finalStatus[i] = "complete";
      setRenderStatus(finalStatus);
    };
    mediaRecorder.start();
    mediaRecorder.pause();
    if (audioCtxRef.current?.state === "suspended") {
      await audioCtxRef.current.resume();
    }
    for (let i = 0; i < stats.chunkCount; i++) {
      setRenderStatus((prev) => ({ ...prev, [i]: "rendering" }));
      const startFrame = i * stats.framesPerChunk;
      const endFrame = Math.min((i + 1) * stats.framesPerChunk - 1, stats.totalFrames - 1);
      const durationFrames = endFrame - startFrame + 1;
      const durationMs = durationFrames / fps * 1e3;
      if (playerRef.current) {
        playerRef.current.pause();
        if (audioElRef.current) audioElRef.current.pause();
        playerRef.current.seekTo(startFrame);
        if (audioElRef.current) {
          audioElRef.current.currentTime = startFrame / fps;
        }
        await new Promise((r) => setTimeout(r, 800));
        mediaRecorder.resume();
        playerRef.current.play();
        if (audioElRef.current) audioElRef.current.play();
        await new Promise((r) => setTimeout(r, durationMs));
        playerRef.current.pause();
        if (audioElRef.current) audioElRef.current.pause();
        mediaRecorder.pause();
        await new Promise((r) => setTimeout(r, 100));
      }
      setRenderStatus((prev) => ({ ...prev, [i]: "complete" }));
    }
    mediaRecorder.stop();
  };
  const renderAllChunks = async () => {
    if (combineChunks) {
      await renderCombinedVideo();
    } else {
      for (let i = 0; i < stats.chunkCount; i++) {
        if (renderStatus[i] !== "complete") {
          await recordChunk(i);
          await new Promise((r) => setTimeout(r, 1e3));
        }
      }
    }
  };
  return /* @__PURE__ */ jsxDEV("div", { style: styles.container, children: [
    showDebug && /* @__PURE__ */ jsxDEV("header", { style: styles.header, children: [
      /* @__PURE__ */ jsxDEV("h1", { style: styles.h1, children: "\u{1F3AC} Remotion Smart Chunk Manager" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 446,
        columnNumber: 11
      }),
      /* @__PURE__ */ jsxDEV("p", { style: styles.subtitle, children: "Optimized rendering pipeline for WebSim & Lambda" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 447,
        columnNumber: 11
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 445,
      columnNumber: 9
    }),
    /* @__PURE__ */ jsxDEV("div", { style: styles.grid, children: [
      showDebug && /* @__PURE__ */ jsxDEV("div", { style: styles.card, children: [
        /* @__PURE__ */ jsxDEV("h2", { style: { marginBottom: "20px" }, children: "\u2699\uFE0F Video Configuration" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 455,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Total Duration (seconds)" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 458,
            columnNumber: 15
          }),
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "number",
              style: styles.input,
              value: duration,
              onChange: (e) => setDuration(parseInt(e.target.value) || 0),
              min: "1",
              max: "3600"
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 459,
              columnNumber: 15
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 457,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Frame Rate (fps)" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 469,
            columnNumber: 15
          }),
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "number",
              style: styles.input,
              value: fps,
              onChange: (e) => setFps(parseInt(e.target.value) || 0),
              min: "1",
              max: "60"
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 470,
              columnNumber: 15
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 468,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Render Strategy" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 480,
            columnNumber: 15
          }),
          /* @__PURE__ */ jsxDEV(
            "select",
            {
              style: styles.input,
              value: strategy,
              onChange: (e) => setStrategy(e.target.value),
              children: [
                /* @__PURE__ */ jsxDEV("option", { value: "auto", children: "Auto (Recommended)" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 486,
                  columnNumber: 17
                }),
                /* @__PURE__ */ jsxDEV("option", { value: "frames", children: "Custom Frames Per Chunk" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 487,
                  columnNumber: 17
                }),
                /* @__PURE__ */ jsxDEV("option", { value: "concurrency", children: "Custom Concurrency" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 488,
                  columnNumber: 17
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "<stdin>",
              lineNumber: 481,
              columnNumber: 15
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 479,
          columnNumber: 13
        }),
        strategy === "frames" && /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Frames Per Chunk" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 494,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "number",
              style: styles.input,
              value: customFrames,
              onChange: (e) => setCustomFrames(parseInt(e.target.value) || 0)
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 495,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 493,
          columnNumber: 15
        }),
        strategy === "concurrency" && /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Concurrency" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 506,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "number",
              style: styles.input,
              value: customConcurrency,
              onChange: (e) => setCustomConcurrency(parseInt(e.target.value) || 0)
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 507,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 505,
          columnNumber: 15
        }),
        /* @__PURE__ */ jsxDEV("div", { style: {
          ...styles.infoBox,
          borderColor: stats.chunkCount > 50 ? "#ff9800" : "#4caf50",
          background: stats.chunkCount > 50 ? "rgba(255, 152, 0, 0.2)" : "rgba(76, 175, 80, 0.2)"
        }, children: stats.chunkCount > 50 ? `\u26A0\uFE0F Warning: ${stats.chunkCount} chunks is high. Consider increasing frames per chunk.` : `\u2705 Optimal: ${stats.chunkCount} chunks. Estimated render time: ~${Math.ceil(stats.chunkCount * 4)}s` }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 516,
          columnNumber: 13
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 454,
        columnNumber: 11
      }),
      showDebug && /* @__PURE__ */ jsxDEV("div", { style: styles.card, children: [
        /* @__PURE__ */ jsxDEV("h2", { style: { marginBottom: "20px" }, children: "\u{1F4CA} Render Statistics" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 532,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.stats, children: [
          /* @__PURE__ */ jsxDEV("div", { style: styles.stat, children: [
            /* @__PURE__ */ jsxDEV("span", { style: styles.statValue, children: stats.totalFrames }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 536,
              columnNumber: 17
            }),
            /* @__PURE__ */ jsxDEV("span", { style: styles.statLabel, children: "Total Frames" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 537,
              columnNumber: 17
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 535,
            columnNumber: 15
          }),
          /* @__PURE__ */ jsxDEV("div", { style: styles.stat, children: [
            /* @__PURE__ */ jsxDEV("span", { style: styles.statValue, children: stats.chunkCount }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 540,
              columnNumber: 17
            }),
            /* @__PURE__ */ jsxDEV("span", { style: styles.statLabel, children: "Chunks" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 541,
              columnNumber: 17
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 539,
            columnNumber: 15
          }),
          /* @__PURE__ */ jsxDEV("div", { style: styles.stat, children: [
            /* @__PURE__ */ jsxDEV("span", { style: styles.statValue, children: stats.framesPerChunk }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 544,
              columnNumber: 17
            }),
            /* @__PURE__ */ jsxDEV("span", { style: styles.statLabel, children: "Frames/Chunk" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 545,
              columnNumber: 17
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 543,
            columnNumber: 15
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 534,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("label", { style: styles.checkboxLabel, children: [
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "checkbox",
              style: styles.checkbox,
              checked: combineChunks,
              onChange: (e) => setCombineChunks(e.target.checked)
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 550,
              columnNumber: 15
            }
          ),
          "Combine all chunks into one file"
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 549,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            style: { ...styles.button, opacity: recording ? 0.5 : 1 },
            onClick: renderAllChunks,
            disabled: recording,
            children: recording ? "\u{1F534} Rendering & Recording..." : combineChunks ? "\u{1F3AC} Render & Combine All" : "\u{1F3AC} Client-Side Render All Chunks"
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 559,
            columnNumber: 13
          }
        ),
        /* @__PURE__ */ jsxDEV("p", { style: { marginTop: "10px", fontSize: "12px", opacity: 0.7, textAlign: "center" }, children: combineChunks ? "Plays segments sequentially and merges them into a single .webm download." : "Plays video and downloads individual .webm files for each chunk." }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 572,
          columnNumber: 13
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 531,
        columnNumber: 11
      }),
      /* @__PURE__ */ jsxDEV("div", { style: styles.playerWrapper, children: stats.totalFrames > 0 ? /* @__PURE__ */ jsxDEV(
        Player,
        {
          ref: playerRef,
          component: SinkComposition,
          durationInFrames: stats.totalFrames,
          fps,
          compositionWidth: 1080,
          compositionHeight: 1920,
          controls: true,
          loop: true,
          muted: recording,
          style: {
            width: "100%",
            maxWidth: "360px",
            aspectRatio: "9/16",
            boxShadow: "0 0 20px rgba(0,0,0,0.5)"
          }
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 584,
          columnNumber: 13
        }
      ) : /* @__PURE__ */ jsxDEV("div", { style: {
        width: "100%",
        maxWidth: "360px",
        aspectRatio: "9/16",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.5)",
        borderRadius: "10px",
        color: "white"
      }, children: "Invalid Duration" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 602,
        columnNumber: 14
      }) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 582,
        columnNumber: 9
      }),
      showDebug && /* @__PURE__ */ jsxDEV("div", { style: { ...styles.card, gridColumn: "1 / -1" }, children: [
        /* @__PURE__ */ jsxDEV("h2", { style: { marginBottom: "20px" }, children: "\u{1F4E6} Chunk Visualization" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 615,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("p", { style: { opacity: 0.8, fontSize: "14px" }, children: "Click a chunk to render/download it individually." }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 616,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.chunkGrid, children: [
          Array.from({ length: Math.min(stats.chunkCount, 100) }).map((_, i) => /* @__PURE__ */ jsxDEV(
            "div",
            {
              style: {
                ...styles.chunkBox,
                borderColor: renderStatus[i] === "rendering" ? "#ff9800" : renderStatus[i] === "complete" ? "#4caf50" : "rgba(255, 255, 255, 0.3)",
                background: renderStatus[i] === "rendering" ? "rgba(255, 152, 0, 0.2)" : renderStatus[i] === "complete" ? "rgba(76, 175, 80, 0.2)" : "rgba(255, 255, 255, 0.1)"
              },
              onClick: () => recordChunk(i),
              children: [
                /* @__PURE__ */ jsxDEV("strong", { children: i + 1 }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 631,
                  columnNumber: 19
                }),
                renderStatus[i] === "complete" && /* @__PURE__ */ jsxDEV("span", { children: "\u2713" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 632,
                  columnNumber: 54
                })
              ]
            },
            i,
            true,
            {
              fileName: "<stdin>",
              lineNumber: 622,
              columnNumber: 17
            }
          )),
          stats.chunkCount > 100 && /* @__PURE__ */ jsxDEV("div", { style: styles.chunkBox, children: [
            /* @__PURE__ */ jsxDEV("strong", { children: [
              "+",
              stats.chunkCount - 100
            ] }, void 0, true, {
              fileName: "<stdin>",
              lineNumber: 637,
              columnNumber: 19
            }),
            /* @__PURE__ */ jsxDEV("span", { children: "more" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 638,
              columnNumber: 19
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 636,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 620,
          columnNumber: 13
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 614,
        columnNumber: 11
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 451,
      columnNumber: 7
    })
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 443,
    columnNumber: 5
  });
};
createRoot(document.getElementById("app")).render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 649,
  columnNumber: 51
}));
