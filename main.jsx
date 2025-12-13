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
    const stream = canvas.captureStream(fps);
    const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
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
      playerRef.current.seekTo(startFrame);
      await new Promise((r) => setTimeout(r, 500));
      mediaRecorder.start();
      playerRef.current.play();
      setTimeout(() => {
        playerRef.current.pause();
        mediaRecorder.stop();
      }, durationMs + 100);
    }
  };
  const renderAllChunks = async () => {
    for (let i = 0; i < stats.chunkCount; i++) {
      if (renderStatus[i] !== "complete") {
        await recordChunk(i);
        await new Promise((r) => setTimeout(r, 1e3));
      }
    }
  };
  return /* @__PURE__ */ jsxDEV("div", { style: styles.container, children: [
    /* @__PURE__ */ jsxDEV("header", { style: styles.header, children: [
      /* @__PURE__ */ jsxDEV("h1", { style: styles.h1, children: "\u{1F3AC} Remotion Smart Chunk Manager" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 268,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("p", { style: styles.subtitle, children: "Optimized rendering pipeline for WebSim & Lambda" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 269,
        columnNumber: 9
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 267,
      columnNumber: 7
    }),
    /* @__PURE__ */ jsxDEV("div", { style: styles.grid, children: [
      /* @__PURE__ */ jsxDEV("div", { style: styles.card, children: [
        /* @__PURE__ */ jsxDEV("h2", { style: { marginBottom: "20px" }, children: "\u2699\uFE0F Video Configuration" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 275,
          columnNumber: 11
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Total Duration (seconds)" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 278,
            columnNumber: 13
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
              lineNumber: 279,
              columnNumber: 13
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 277,
          columnNumber: 11
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Frame Rate (fps)" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 289,
            columnNumber: 13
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
              lineNumber: 290,
              columnNumber: 13
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 288,
          columnNumber: 11
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Render Strategy" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 300,
            columnNumber: 13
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
                  lineNumber: 306,
                  columnNumber: 15
                }),
                /* @__PURE__ */ jsxDEV("option", { value: "frames", children: "Custom Frames Per Chunk" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 307,
                  columnNumber: 15
                }),
                /* @__PURE__ */ jsxDEV("option", { value: "concurrency", children: "Custom Concurrency" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 308,
                  columnNumber: 15
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "<stdin>",
              lineNumber: 301,
              columnNumber: 13
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 299,
          columnNumber: 11
        }),
        strategy === "frames" && /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Frames Per Chunk" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 314,
            columnNumber: 15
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
              lineNumber: 315,
              columnNumber: 15
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 313,
          columnNumber: 13
        }),
        strategy === "concurrency" && /* @__PURE__ */ jsxDEV("div", { style: styles.controlGroup, children: [
          /* @__PURE__ */ jsxDEV("label", { style: styles.label, children: "Concurrency" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 326,
            columnNumber: 15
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
              lineNumber: 327,
              columnNumber: 15
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 325,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { style: {
          ...styles.infoBox,
          borderColor: stats.chunkCount > 50 ? "#ff9800" : "#4caf50",
          background: stats.chunkCount > 50 ? "rgba(255, 152, 0, 0.2)" : "rgba(76, 175, 80, 0.2)"
        }, children: stats.chunkCount > 50 ? `\u26A0\uFE0F Warning: ${stats.chunkCount} chunks is high. Consider increasing frames per chunk.` : `\u2705 Optimal: ${stats.chunkCount} chunks. Estimated render time: ~${Math.ceil(stats.chunkCount * 4)}s` }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 336,
          columnNumber: 11
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 274,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("div", { style: styles.card, children: [
        /* @__PURE__ */ jsxDEV("h2", { style: { marginBottom: "20px" }, children: "\u{1F4CA} Render Statistics" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 350,
          columnNumber: 11
        }),
        /* @__PURE__ */ jsxDEV("div", { style: styles.stats, children: [
          /* @__PURE__ */ jsxDEV("div", { style: styles.stat, children: [
            /* @__PURE__ */ jsxDEV("span", { style: styles.statValue, children: stats.totalFrames }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 354,
              columnNumber: 15
            }),
            /* @__PURE__ */ jsxDEV("span", { style: styles.statLabel, children: "Total Frames" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 355,
              columnNumber: 15
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 353,
            columnNumber: 13
          }),
          /* @__PURE__ */ jsxDEV("div", { style: styles.stat, children: [
            /* @__PURE__ */ jsxDEV("span", { style: styles.statValue, children: stats.chunkCount }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 358,
              columnNumber: 15
            }),
            /* @__PURE__ */ jsxDEV("span", { style: styles.statLabel, children: "Chunks" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 359,
              columnNumber: 15
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 357,
            columnNumber: 13
          }),
          /* @__PURE__ */ jsxDEV("div", { style: styles.stat, children: [
            /* @__PURE__ */ jsxDEV("span", { style: styles.statValue, children: stats.framesPerChunk }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 362,
              columnNumber: 15
            }),
            /* @__PURE__ */ jsxDEV("span", { style: styles.statLabel, children: "Frames/Chunk" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 363,
              columnNumber: 15
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 361,
            columnNumber: 13
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 352,
          columnNumber: 11
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            style: { ...styles.button, opacity: recording ? 0.5 : 1 },
            onClick: renderAllChunks,
            disabled: recording,
            children: recording ? "\u{1F534} Rendering & Recording..." : "\u{1F3AC} Client-Side Render All Chunks"
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 367,
            columnNumber: 11
          }
        ),
        /* @__PURE__ */ jsxDEV("p", { style: { marginTop: "10px", fontSize: "12px", opacity: 0.7, textAlign: "center" }, children: "Note: This will play the video and download .webm files for each chunk." }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 375,
          columnNumber: 11
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 349,
        columnNumber: 9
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
          lineNumber: 383,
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
        lineNumber: 400,
        columnNumber: 14
      }) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 381,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("div", { style: { ...styles.card, gridColumn: "1 / -1" }, children: [
        /* @__PURE__ */ jsxDEV("h2", { style: { marginBottom: "20px" }, children: "\u{1F4E6} Chunk Visualization" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 412,
          columnNumber: 11
        }),
        /* @__PURE__ */ jsxDEV("p", { style: { opacity: 0.8, fontSize: "14px" }, children: "Click a chunk to render/download it individually." }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 413,
          columnNumber: 11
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
                  lineNumber: 428,
                  columnNumber: 17
                }),
                renderStatus[i] === "complete" && /* @__PURE__ */ jsxDEV("span", { children: "\u2713" }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 429,
                  columnNumber: 52
                })
              ]
            },
            i,
            true,
            {
              fileName: "<stdin>",
              lineNumber: 419,
              columnNumber: 15
            }
          )),
          stats.chunkCount > 100 && /* @__PURE__ */ jsxDEV("div", { style: styles.chunkBox, children: [
            /* @__PURE__ */ jsxDEV("strong", { children: [
              "+",
              stats.chunkCount - 100
            ] }, void 0, true, {
              fileName: "<stdin>",
              lineNumber: 434,
              columnNumber: 17
            }),
            /* @__PURE__ */ jsxDEV("span", { children: "more" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 435,
              columnNumber: 17
            })
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 433,
            columnNumber: 15
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 417,
          columnNumber: 11
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 411,
        columnNumber: 9
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 272,
      columnNumber: 7
    })
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 266,
    columnNumber: 5
  });
};
createRoot(document.getElementById("app")).render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 445,
  columnNumber: 51
}));
