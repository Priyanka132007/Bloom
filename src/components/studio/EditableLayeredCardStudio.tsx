import React, { useCallback, useEffect, useMemo, useState } from "react";
import DOMPurify from "dompurify";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Layers,
  RotateCcw,
  Sparkles,
  Type,
} from "lucide-react";

interface SvgLayerItem {
  id: string;
  label: string;
  visible: boolean;
  accentColor: string;
  innerXml: string;
}

interface EditableTextNode {
  id: string;
  layerId: string;
  text: string;
}

interface EditableLayeredCardStudioProps {
  occasion: string;
  personalizedMessage: string;
  onAttachToBouquet: (
    svgMarkup: string,
    updatedMessage: string,
    updatedOccasion: string
  ) => void;
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildAtelierTemplateSvg(titleText: string, messageText: string): string {
  const safeTitle = escapeXml(titleText || "Anniversary");
  const lines = (messageText || "To moments that bloom effortlessly.")
    .slice(0, 140)
    .match(/.{1,36}(\s|$)/g) || [messageText];
  const line1 = escapeXml((lines[0] || "").trim());
  const line2 = escapeXml((lines[1] || "").trim());
  const line3 = escapeXml((lines[2] || "").trim());

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <g id="layer-backdrop" data-label="Ivory Card Stock &amp; Frame">
    <rect x="0" y="0" width="600" height="420" rx="18" fill="#F7F3EB" />
    <rect x="18" y="18" width="564" height="384" rx="12" fill="#FFFFFF" stroke="#E5DDD2" stroke-width="2" />
    <rect x="30" y="30" width="540" height="360" rx="8" fill="#FAF7F2" stroke="#D8C9BC" stroke-width="1" />
    <circle cx="510" cy="95" r="72" fill="#F5E8E8" opacity="0.7" />
  </g>
  <g id="layer-foliage" data-label="Sage Eucalyptus &amp; Lily Leaves">
    <path d="M88 352 C110 295, 142 250, 175 215" fill="none" stroke="#697B68" stroke-width="3" stroke-linecap="round" />
    <ellipse cx="110" cy="306" rx="16" ry="9" transform="rotate(-35 110 306)" fill="#697B68" opacity="0.88" />
    <ellipse cx="136" cy="276" rx="15" ry="8" transform="rotate(24 136 276)" fill="#7E917D" opacity="0.9" />
    <ellipse cx="148" cy="242" rx="14" ry="8" transform="rotate(-28 148 242)" fill="#697B68" opacity="0.85" />
    <path d="M510 350 C486 300, 456 262, 424 228" fill="none" stroke="#697B68" stroke-width="2.5" stroke-linecap="round" />
    <ellipse cx="485" cy="305" rx="14" ry="8" transform="rotate(32 485 305)" fill="#697B68" opacity="0.85" />
    <ellipse cx="458" cy="272" rx="13" ry="7" transform="rotate(-24 458 272)" fill="#7E917D" opacity="0.9" />
  </g>
  <g id="layer-lilies-roses" data-label="Pink Lilies, Roses &amp; Baby's Breath">
    <g transform="translate(132 165)">
      <ellipse cx="0" cy="-26" rx="11" ry="25" fill="#F2B8C6" />
      <ellipse cx="22" cy="-12" rx="11" ry="24" transform="rotate(60 22 -12)" fill="#F2B8C6" />
      <ellipse cx="22" cy="12" rx="11" ry="24" transform="rotate(120 22 12)" fill="#E89DB0" />
      <ellipse cx="0" cy="26" rx="11" ry="25" fill="#F2B8C6" />
      <ellipse cx="-22" cy="12" rx="11" ry="24" transform="rotate(-120 -22 12)" fill="#E89DB0" />
      <ellipse cx="-22" cy="-12" rx="11" ry="24" transform="rotate(-60 -22 -12)" fill="#F2B8C6" />
      <circle cx="0" cy="0" r="6" fill="#C98A3D" />
    </g>
    <g transform="translate(184 225)">
      <circle cx="0" cy="0" r="22" fill="#E69DB0" />
      <circle cx="-4" cy="-3" r="15" fill="#F2B8C6" />
      <circle cx="2" cy="2" r="9" fill="#D5738E" />
    </g>
    <circle cx="96" cy="212" r="4" fill="#FFFFFF" stroke="#E5DDD2" stroke-width="1" />
    <circle cx="110" cy="224" r="3.5" fill="#FFFFFF" stroke="#E5DDD2" stroke-width="1" />
    <circle cx="164" cy="134" r="4" fill="#FFFFFF" stroke="#E5DDD2" stroke-width="1" />
    <circle cx="478" cy="188" r="16" fill="#F2B8C6" opacity="0.9" />
    <circle cx="478" cy="188" r="9" fill="#D5738E" opacity="0.9" />
  </g>
  <g id="layer-ribbon" data-label="Satin Bow &amp; Wax Seal">
    <path d="M56 346 Q300 326 544 346" fill="none" stroke="#E6A8B4" stroke-width="8" stroke-linecap="round" opacity="0.85" />
    <circle cx="512" cy="340" r="20" fill="#713D4C" />
    <circle cx="512" cy="340" r="14" fill="none" stroke="#F5E8E8" stroke-width="1.2" opacity="0.7" />
    <text x="512" y="345" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="14" font-weight="600" fill="#F7F3EB">B</text>
  </g>
  <g id="layer-typography" data-label="Card Greeting Typography">
    <text x="320" y="96" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" letter-spacing="3" fill="#697B68">BLOOMTN · COIMBATORE ATELIER</text>
    <text x="320" y="148" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="38" font-weight="600" fill="#261B1E">${safeTitle}</text>
    <text x="320" y="206" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="21" font-style="italic" fill="#5E4D52">${line1}</text>
    <text x="320" y="236" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="21" font-style="italic" fill="#5E4D52">${line2}</text>
    <text x="320" y="266" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="21" font-style="italic" fill="#5E4D52">${line3}</text>
    <text x="320" y="314" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" letter-spacing="2" fill="#713D4C">HAND-TIED WITH FRESH STEMS</text>
  </g>
</svg>`;
}

function humanizeLayerName(rawId: string, index: number): string {
  if (!rawId) return `Layer ${index + 1}`;
  return rawId
    .replace(/^layer[-_]?/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseSvgIntoLayers(rawSvg: string): {
  viewBox: string;
  layers: SvgLayerItem[];
} {
  const clean = DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } });
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, "image/svg+xml");
  const svgEl = doc.querySelector("svg");

  if (!svgEl) {
    return { viewBox: "0 0 600 420", layers: [] };
  }

  const viewBox = svgEl.getAttribute("viewBox") || "0 0 600 420";
  const serializer = new XMLSerializer();

  const directGroups = Array.from(svgEl.children).filter(
    (el) => el.tagName.toLowerCase() === "g"
  );

  let layers: SvgLayerItem[] = [];

  if (directGroups.length > 0) {
    layers = directGroups.map((group, idx) => {
      const id = group.getAttribute("id") || `layer-${idx + 1}`;
      const label =
        group.getAttribute("data-label") ||
        group.getAttribute("inkscape:label") ||
        humanizeLayerName(id, idx);
      const firstFill =
        group.querySelector("[fill]:not([fill='none'])")?.getAttribute("fill") ||
        "#713D4C";
      const innerXml = Array.from(group.childNodes)
        .map((n) => serializer.serializeToString(n))
        .join("");

      return {
        id,
        label,
        visible: group.getAttribute("display") !== "none",
        accentColor: /^#[0-9a-fA-F]{3,8}$/.test(firstFill) ? firstFill : "#713D4C",
        innerXml,
      };
    });
  } else {
    const looseXml = Array.from(svgEl.childNodes)
      .map((n) => serializer.serializeToString(n))
      .join("");
    if (looseXml.trim()) {
      layers = [
        {
          id: "layer-artwork",
          label: "Vector Artwork",
          visible: true,
          accentColor: "#713D4C",
          innerXml: looseXml,
        },
      ];
    }
  }

  return { viewBox, layers };
}

function extractTextNodes(layers: SvgLayerItem[]): EditableTextNode[] {
  const parser = new DOMParser();
  const nodes: EditableTextNode[] = [];
  layers.forEach((layer) => {
    const wrapped = `<svg xmlns="http://www.w3.org/2000/svg"><g>${layer.innerXml}</g></svg>`;
    const doc = parser.parseFromString(wrapped, "image/svg+xml");
    const texts = Array.from(doc.querySelectorAll("text"));
    texts.forEach((el, idx) => {
      nodes.push({
        id: `${layer.id}::${idx}`,
        layerId: layer.id,
        text: el.textContent ?? "",
      });
    });
  });
  return nodes;
}

const LAYER_SWATCHES = ["#713D4C", "#697B68", "#F2B8C6", "#F7F3EB", "#C8A45D", "#261B1E"];

export const EditableLayeredCardStudio: React.FC<EditableLayeredCardStudioProps> = ({
  occasion,
  personalizedMessage,
  onAttachToBouquet,
}) => {
  const [sourceTag, setSourceTag] = useState<"template" | "nano-banana-3">("template");
  const [viewBox, setViewBox] = useState("0 0 600 420");
  const [layers, setLayers] = useState<SvgLayerItem[]>(() => {
    const parsed = parseSvgIntoLayers(
      buildAtelierTemplateSvg(occasion, personalizedMessage)
    );
    return parsed.layers;
  });

  const [aiPrompt, setAiPrompt] = useState(
    "Minimal luxury floral border with blush Oriental pink lilies, dusty pink roses, eucalyptus, and wax seal motif"
  );
  const [cardTitle, setCardTitle] = useState(occasion);
  const [cardMessage, setCardMessage] = useState(personalizedMessage);
  const [palettePref, setPalettePref] = useState(
    "Blush Rose #F5E8E8, Warm Ivory #F7F3EB, Sage Green #697B68, Deep Rose #713D4C"
  );
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [attachedNotice, setAttachedNotice] = useState(false);

  useEffect(() => {
    setCardTitle(occasion);
  }, [occasion]);

  useEffect(() => {
    setCardMessage(personalizedMessage);
  }, [personalizedMessage]);

  const composedSvg = useMemo(() => {
    const groupsXml = layers
      .filter((l) => l.visible)
      .map(
        (l) =>
          `<g id="${escapeXml(l.id)}" data-label="${escapeXml(l.label)}">${l.innerXml}</g>`
      )
      .join("\n  ");

    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeXml(
      viewBox
    )}" width="600" height="420">${groupsXml}</svg>`;
    return DOMPurify.sanitize(raw, { USE_PROFILES: { svg: true } });
  }, [layers, viewBox]);

  const editableTexts = useMemo(() => extractTextNodes(layers), [layers]);

  const handleResetTemplate = useCallback(() => {
    const parsed = parseSvgIntoLayers(buildAtelierTemplateSvg(cardTitle, cardMessage));
    setViewBox(parsed.viewBox);
    setLayers(parsed.layers);
    setSourceTag("template");
    setAiError(null);
  }, [cardTitle, cardMessage]);

  const toggleLayerVisibility = (id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l))
    );
  };

  const moveLayer = (index: number, direction: -1 | 1) => {
    setLayers((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const recolorLayer = (layerId: string, newColor: string) => {
    setLayers((prev) =>
      prev.map((layer) => {
        if (layer.id !== layerId) return layer;
        const parser = new DOMParser();
        const doc = parser.parseFromString(
          `<svg xmlns="http://www.w3.org/2000/svg"><g>${layer.innerXml}</g></svg>`,
          "image/svg+xml"
        );
        const group = doc.querySelector("g");
        if (!group) return layer;

        const targets = group.querySelectorAll(
          "path, circle, ellipse, rect, polygon, text"
        );
        targets.forEach((el) => {
          const fill = el.getAttribute("fill");
          const stroke = el.getAttribute("stroke");
          if (fill && fill !== "none" && fill !== "#FFFFFF") {
            el.setAttribute("fill", newColor);
          } else if (stroke && stroke !== "none") {
            el.setAttribute("stroke", newColor);
          }
        });

        const serializer = new XMLSerializer();
        const nextInner = Array.from(group.childNodes)
          .map((n) => serializer.serializeToString(n))
          .join("");

        return { ...layer, accentColor: newColor, innerXml: nextInner };
      })
    );
  };

  const updateTextNode = (nodeId: string, nextValue: string) => {
    const [layerId, idxStr] = nodeId.split("::");
    const textIndex = Number(idxStr);
    setLayers((prev) =>
      prev.map((layer) => {
        if (layer.id !== layerId) return layer;
        const parser = new DOMParser();
        const doc = parser.parseFromString(
          `<svg xmlns="http://www.w3.org/2000/svg"><g>${layer.innerXml}</g></svg>`,
          "image/svg+xml"
        );
        const group = doc.querySelector("g");
        if (!group) return layer;
        const texts = Array.from(group.querySelectorAll("text"));
        if (texts[textIndex]) {
          texts[textIndex].textContent = nextValue;
        }
        const serializer = new XMLSerializer();
        const nextInner = Array.from(group.childNodes)
          .map((n) => serializer.serializeToString(n))
          .join("");
        return { ...layer, innerXml: nextInner };
      })
    );
  };

  const handleGenerateNanoBanana = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setLoadingAi(true);
    setAiError(null);

    try {
      const res = await fetch("/api/bouquet/layered-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt.trim(),
          cardTitle: cardTitle.trim(),
          cardMessage: cardMessage.trim(),
          palette: palettePref.trim(),
        }),
      });
      const data = (await res.json()) as { svg?: string; error?: string };
      if (!res.ok || !data.svg) {
        throw new Error(
          data.error ||
            "Nano Banana 3 did not return layered SVG artwork. Verify paid GEMINI_API_KEY in Settings > Secrets."
        );
      }

      const parsed = parseSvgIntoLayers(data.svg);
      if (parsed.layers.length === 0) {
        throw new Error("Returned SVG did not contain editable vector layers.");
      }
      setViewBox(parsed.viewBox);
      setLayers(parsed.layers);
      setSourceTag("nano-banana-3");
    } catch (err: unknown) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Could not reach Nano Banana 3 layered SVG endpoint."
      );
    } finally {
      setLoadingAi(false);
    }
  };

  const handleExportSvg = () => {
    const blob = new Blob([composedSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `bloomtn-greeting-card-${Date.now()}.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleAttach = () => {
    onAttachToBouquet(composedSvg, cardMessage, cardTitle);
    setAttachedNotice(true);
    window.setTimeout(() => setAttachedNotice(false), 2000);
  };

  return (
    <section
      id="card-layer-studio"
      className="py-16 sm:py-24 bg-[#F7F3EB] border-b border-[#E5DDD2]"
      aria-label="Editable Layered Greeting Card Studio"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#E5DDD2]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#697B68] font-medium">
              Create Editable Layers · Botanical Stationery
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl text-[#261B1E] mt-1">
              Editable Layered Greeting Card Studio
            </h2>
            <p className="text-sm text-[#5E4D52] mt-2 max-w-2xl leading-relaxed">
              Toggle botanical &lt;g&gt; layers, reorder stack depth, restyle accent pigments, edit card typography live, or generate fresh layered vector artwork with Nano Banana 3.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD2] text-xs font-medium text-[#5E4D52]">
              {sourceTag === "nano-banana-3"
                ? "Active Source: Nano Banana 3 Layered SVG"
                : "Active Source: Atelier Card Template (Ready to Edit)"}
            </span>
            <button
              type="button"
              onClick={handleResetTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#DCD2C6] text-xs font-medium text-[#261B1E] hover:bg-[#F5E8E8] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Template
            </button>
          </div>
        </div>

        {/* Main Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
          {/* Left: Live Sanitized SVG Canvas & Actions */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-[#E5DDD2] bg-white p-4 sm:p-6 shadow-sm">
              <div
                className="w-full aspect-[600/420] rounded-xl overflow-hidden bg-[#FAF7F2] border border-[#EFE8DE] flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                dangerouslySetInnerHTML={{ __html: composedSvg }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleExportSvg}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#713D4C]/35 bg-white text-xs font-medium text-[#261B1E] hover:bg-[#F5E8E8] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export Editable .SVG
              </button>

              <button
                type="button"
                onClick={handleAttach}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#713D4C] text-white text-xs font-medium hover:bg-[#5B2F3C] cursor-pointer"
              >
                {attachedNotice ? (
                  <>
                    <Check className="w-4 h-4" />
                    Card Attached to Active Bouquet
                  </>
                ) : (
                  <>
                    <Layers className="w-4 h-4" />
                    Attach Card to Active Bouquet
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Layer Controls, Live Text Editing & Nano Banana 3 Generator */}
          <div className="lg:col-span-6 space-y-6">
            {/* Layer Stack Manager */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5DDD2] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#261B1E] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#713D4C]" />
                  SVG Layer Stack ({layers.length} &lt;g&gt; layers)
                </h3>
                <span className="text-[11px] text-[#5E4D52]">Bottom → Top Paint Order</span>
              </div>

              <div className="space-y-2.5">
                {layers.map((layer, idx) => (
                  <div
                    key={layer.id}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      layer.visible
                        ? "border-[#E5DDD2] bg-[#FAF7F2]"
                        : "border-dashed border-[#DCD2C6] bg-white opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleLayerVisibility(layer.id)}
                        aria-label={layer.visible ? `Hide ${layer.label}` : `Show ${layer.label}`}
                        className="p-1.5 rounded-lg bg-white border border-[#DCD2C6] text-[#261B1E] hover:bg-[#F5E8E8] cursor-pointer"
                      >
                        {layer.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#261B1E] truncate">
                          {layer.label}
                        </p>
                        <p className="text-[11px] text-[#5E4D52] truncate">#{layer.id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Quick Accent Restyle Swatches */}
                      <div className="flex items-center gap-1 pr-2 border-r border-[#E5DDD2]">
                        {LAYER_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => recolorLayer(layer.id, hex)}
                            aria-label={`Restyle ${layer.label} to ${hex}`}
                            className={`w-4 h-4 rounded-full border cursor-pointer ${
                              layer.accentColor.toLowerCase() === hex.toLowerCase()
                                ? "border-[#261B1E] scale-110"
                                : "border-black/15"
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveLayer(idx, -1)}
                        aria-label={`Move ${layer.label} backward`}
                        className="p-1.5 rounded-lg bg-white border border-[#DCD2C6] text-[#5E4D52] disabled:opacity-40 hover:text-[#261B1E] cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === layers.length - 1}
                        onClick={() => moveLayer(idx, 1)}
                        aria-label={`Move ${layer.label} forward`}
                        className="p-1.5 rounded-lg bg-white border border-[#DCD2C6] text-[#5E4D52] disabled:opacity-40 hover:text-[#261B1E] cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live <text> Editor */}
            {editableTexts.length > 0 && (
              <div className="p-5 rounded-2xl bg-white border border-[#E5DDD2] space-y-3">
                <h3 className="text-sm font-semibold text-[#261B1E] flex items-center gap-2">
                  <Type className="w-4 h-4 text-[#697B68]" />
                  Live SVG &lt;text&gt; Layer Copy
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {editableTexts.map((node, index) => (
                    <div key={node.id}>
                      <label className="block text-[11px] text-[#5E4D52] mb-1">
                        Text Line {index + 1}
                      </label>
                      <input
                        type="text"
                        value={node.text}
                        onChange={(e) => updateTextNode(node.id, e.target.value)}
                        className="w-full px-3 py-1.5 text-xs bg-[#F7F3EB] border border-[#E5DDD2] rounded-lg text-[#261B1E]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nano Banana 3 Layered SVG Prompt */}
            <form
              onSubmit={handleGenerateNanoBanana}
              className="p-5 rounded-2xl bg-white border border-[#E5DDD2] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#261B1E] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#713D4C]" />
                  Generate Layered Vector Artwork (Nano Banana 3)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#5E4D52] mb-1">
                    Card Heading / Occasion
                  </label>
                  <input
                    type="text"
                    value={cardTitle}
                    onChange={(e) => setCardTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F3EB] border border-[#E5DDD2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#5E4D52] mb-1">
                    Palette Hint
                  </label>
                  <input
                    type="text"
                    value={palettePref}
                    onChange={(e) => setPalettePref(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F3EB] border border-[#E5DDD2] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#5E4D52] mb-1">
                  Card Message
                </label>
                <input
                  type="text"
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F3EB] border border-[#E5DDD2] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#5E4D52] mb-1">
                  Illustration Prompt
                </label>
                <textarea
                  rows={2}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F3EB] border border-[#E5DDD2] rounded-lg"
                />
              </div>

              {aiError && (
                <p className="p-3 rounded-lg bg-[#F5E8E8] text-xs text-[#713D4C] leading-relaxed">
                  {aiError}
                </p>
              )}

              <button
                type="submit"
                disabled={loadingAi}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#697B68] text-white text-xs font-medium hover:bg-[#576856] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingAi ? "Generating Layered SVG..." : "Generate with Nano Banana 3"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
