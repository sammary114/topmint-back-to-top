import { useState, useEffect, useRef } from "react";
import {
  useLoaderData,
  useActionData,
  useSubmit,
  useNavigation,
} from "react-router";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  TextField,
  Select,
  Checkbox,
  Button,
  Banner,
  Box,
  Divider,
  Badge,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

const METAFIELD_NAMESPACE = "topmint_back_to_top";
const METAFIELD_KEY = "settings";

const DEFAULT_SETTINGS = {
  active: true,
  showOnDesktop: true,
  showOnMobile: true,
  position: "bottom-right",
  offsetX: 24,
  offsetY: 24,
  zIndex: 999,
  showAfterPx: 300,
  shape: "circle",
  size: "medium",
  icon: "arrow-up",
  buttonText: "",
  bgColor: "#111827",
  iconColor: "#ffffff",
  borderColor: "#111827",
  borderWidth: 0,
  shadow: "soft",
  scrollBehavior: "smooth",
  entranceAnimation: "fade",
  hoverEffect: "lift",
  progressEnabled: true,
  progressStyle: "ring",
  progressColor: "#10b981",
  progressTrackColor: "#e5e7eb",
  progressHeight: 3,
  showPercentage: true,
};

const COLOR_PRESETS = [
  {
    name: "Minimal Dark",
    bgColor: "#111827",
    iconColor: "#ffffff",
    borderColor: "#111827",
    borderWidth: 0,
    progressColor: "#10b981",
    progressTrackColor: "#374151",
  },
  {
    name: "Clean Light",
    bgColor: "#ffffff",
    iconColor: "#111827",
    borderColor: "#e5e7eb",
    borderWidth: 1,
    progressColor: "#111827",
    progressTrackColor: "#e5e7eb",
  },
  {
    name: "Mint Fresh",
    bgColor: "#065f46",
    iconColor: "#ffffff",
    borderColor: "#065f46",
    borderWidth: 0,
    progressColor: "#34d399",
    progressTrackColor: "#064e3b",
  },
  {
    name: "Ocean Blue",
    bgColor: "#1d4ed8",
    iconColor: "#ffffff",
    borderColor: "#1d4ed8",
    borderWidth: 0,
    progressColor: "#93c5fd",
    progressTrackColor: "#1e3a8a",
  },
];

const DISTANCE_PRESETS = [150, 300, 500, 800];

const COLOR_FIELDS = [
  { key: "bgColor", label: "Button background" },
  { key: "iconColor", label: "Icon & label color" },
  { key: "borderColor", label: "Border color" },
];

const PROGRESS_COLOR_FIELDS = [
  { key: "progressColor", label: "Progress indicator color" },
  { key: "progressTrackColor", label: "Progress track color" },
];

const ALLOWED_POSITIONS = ["bottom-right", "bottom-left"];
const ALLOWED_SHAPES = ["circle", "rounded", "square"];
const ALLOWED_SIZES = ["small", "medium", "large"];
const ALLOWED_ICONS = ["arrow-up", "chevron-up", "double-chevron", "triangle-up"];
const ALLOWED_SHADOWS = ["none", "soft", "strong"];
const ALLOWED_SCROLL = ["smooth", "instant"];
const ALLOWED_ENTRANCE = ["fade", "slide-up", "scale", "none"];
const ALLOWED_HOVER = ["lift", "scale", "pulse", "none"];
const ALLOWED_PROGRESS_STYLES = ["ring", "top-bar", "both"];

function sanitizeColor(value, fallback) {
  if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function pickEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function sanitizeSettings(input) {
  const src = input && typeof input === "object" ? input : {};
  return {
    active: src.active !== false,
    showOnDesktop: src.showOnDesktop !== false,
    showOnMobile: src.showOnMobile !== false,
    position: pickEnum(src.position, ALLOWED_POSITIONS, DEFAULT_SETTINGS.position),
    offsetX: clampNumber(src.offsetX, 0, 160, DEFAULT_SETTINGS.offsetX),
    offsetY: clampNumber(src.offsetY, 0, 200, DEFAULT_SETTINGS.offsetY),
    zIndex: clampNumber(src.zIndex, 10, 99999, DEFAULT_SETTINGS.zIndex),
    showAfterPx: clampNumber(src.showAfterPx, 0, 5000, DEFAULT_SETTINGS.showAfterPx),
    shape: pickEnum(src.shape, ALLOWED_SHAPES, DEFAULT_SETTINGS.shape),
    size: pickEnum(src.size, ALLOWED_SIZES, DEFAULT_SETTINGS.size),
    icon: pickEnum(src.icon, ALLOWED_ICONS, DEFAULT_SETTINGS.icon),
    buttonText:
      typeof src.buttonText === "string" ? src.buttonText.trim().slice(0, 16) : "",
    bgColor: sanitizeColor(src.bgColor, DEFAULT_SETTINGS.bgColor),
    iconColor: sanitizeColor(src.iconColor, DEFAULT_SETTINGS.iconColor),
    borderColor: sanitizeColor(src.borderColor, DEFAULT_SETTINGS.borderColor),
    borderWidth: clampNumber(src.borderWidth, 0, 6, DEFAULT_SETTINGS.borderWidth),
    shadow: pickEnum(src.shadow, ALLOWED_SHADOWS, DEFAULT_SETTINGS.shadow),
    scrollBehavior: pickEnum(
      src.scrollBehavior,
      ALLOWED_SCROLL,
      DEFAULT_SETTINGS.scrollBehavior
    ),
    entranceAnimation: pickEnum(
      src.entranceAnimation,
      ALLOWED_ENTRANCE,
      DEFAULT_SETTINGS.entranceAnimation
    ),
    hoverEffect: pickEnum(
      src.hoverEffect,
      ALLOWED_HOVER,
      DEFAULT_SETTINGS.hoverEffect
    ),
    progressEnabled: src.progressEnabled !== false,
    progressStyle: pickEnum(
      src.progressStyle,
      ALLOWED_PROGRESS_STYLES,
      DEFAULT_SETTINGS.progressStyle
    ),
    progressColor: sanitizeColor(
      src.progressColor,
      DEFAULT_SETTINGS.progressColor
    ),
    progressTrackColor: sanitizeColor(
      src.progressTrackColor,
      DEFAULT_SETTINGS.progressTrackColor
    ),
    progressHeight: clampNumber(
      src.progressHeight,
      2,
      8,
      DEFAULT_SETTINGS.progressHeight
    ),
    showPercentage: src.showPercentage === true,
  };
}

function renderIcon(icon, size) {
  switch (icon) {
    case "chevron-up":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 15 12 9 18 15" />
        </svg>
      );
    case "double-chevron":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="7 12 12 7 17 12" />
          <polyline points="7 17 12 12 17 17" />
        </svg>
      );
    case "triangle-up":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 7l6 9H6l6-9z" />
        </svg>
      );
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      );
  }
}

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);

  let savedSettings = { ...DEFAULT_SETTINGS };

  try {
    const response = await admin.graphql(`
      #graphql
      query GetBackToTopSettings {
        currentAppInstallation {
          id
          metafield(namespace: "${METAFIELD_NAMESPACE}", key: "${METAFIELD_KEY}") {
            value
          }
        }
      }
    `);

    const result = await response.json();
    const rawValue = result?.data?.currentAppInstallation?.metafield?.value;

    if (rawValue) {
      savedSettings = sanitizeSettings({
        ...DEFAULT_SETTINGS,
        ...JSON.parse(rawValue),
      });
    }
  } catch (error) {
    console.error("Failed to load back-to-top settings:", error);
  }

  return {
    shop: session.shop,
    settings: savedSettings,
  };
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  try {
    const formData = await request.formData();
    const rawSettings = formData.get("settings");
    const sanitized = sanitizeSettings(JSON.parse(rawSettings));

    const installRes = await admin.graphql(`
      #graphql
      query GetAppInstallationId {
        currentAppInstallation {
          id
        }
      }
    `);
    const installData = await installRes.json();
    const ownerId = installData?.data?.currentAppInstallation?.id;

    if (!ownerId) {
      return { ok: false, error: "Unable to resolve app installation ID." };
    }

    const mutationRes = await admin.graphql(
      `
      #graphql
      mutation SaveBackToTopSettings($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
            namespace
            key
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
      {
        variables: {
          metafields: [
            {
              ownerId,
              namespace: METAFIELD_NAMESPACE,
              key: METAFIELD_KEY,
              type: "json",
              value: JSON.stringify(sanitized),
            },
          ],
        },
      }
    );

    const mutationData = await mutationRes.json();
    const userErrors = mutationData?.data?.metafieldsSet?.userErrors || [];

    if (userErrors.length > 0) {
      return { ok: false, error: userErrors[0].message };
    }

    return { ok: true, settings: sanitized };
  } catch (error) {
    console.error("Failed to save back-to-top settings:", error);
    return { ok: false, error: "Failed to save settings. Please try again." };
  }
};

export default function BackToTopAdmin() {
  const { shop, settings } = useLoaderData();
  const actionData = useActionData();
  const submit = useSubmit();
  const navigation = useNavigation();

  const isSaving = navigation.state === "submitting";
  const [form, setForm] = useState(settings);
  const [showBanner, setShowBanner] = useState(false);

  const previewRef = useRef(null);
  const [previewScrollPct, setPreviewScrollPct] = useState(62);
  const [previewHovered, setPreviewHovered] = useState(false);
  const [alwaysShowPreview, setAlwaysShowPreview] = useState(true);

  useEffect(() => {
    if (actionData) {
      setShowBanner(true);
      if (actionData.ok && actionData.settings) {
        setForm(actionData.settings);
      }
    }
  }, [actionData]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll > 0) {
      el.scrollTop = Math.round(maxScroll * 0.62);
    }
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      bgColor: preset.bgColor,
      iconColor: preset.iconColor,
      borderColor: preset.borderColor,
      borderWidth: preset.borderWidth,
      progressColor: preset.progressColor,
      progressTrackColor: preset.progressTrackColor,
    }));
  };

  const handleSave = () => {
    setShowBanner(false);
    submit({ settings: JSON.stringify(form) }, { method: "post" });
  };

  const handlePreviewScroll = () => {
    const el = previewRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setPreviewScrollPct(0);
      return;
    }
    const pct = Math.round((el.scrollTop / maxScroll) * 100);
    setPreviewScrollPct(Math.min(100, Math.max(0, pct)));
  };

  const scrollPreviewTo = (ratio) => {
    const el = previewRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    el.scrollTo({
      top: Math.round(maxScroll * ratio),
      behavior: form.scrollBehavior === "instant" ? "auto" : "smooth",
    });
  };

  const themeEditorUrl = `https://${shop}/admin/themes/current/editor?context=apps`;

  const sizePx = form.size === "small" ? 40 : form.size === "large" ? 56 : 48;
  const iconPx = form.size === "small" ? 18 : form.size === "large" ? 24 : 20;
  const borderRadius =
    form.shape === "square" ? "0px" : form.shape === "rounded" ? "12px" : "999px";
  const shadowCss =
    form.shadow === "none"
      ? "none"
      : form.shadow === "strong"
      ? "0 14px 32px rgba(15, 23, 42, 0.28)"
      : "0 8px 24px rgba(15, 23, 42, 0.16)";

  const showRing =
    form.progressEnabled &&
    (form.progressStyle === "ring" || form.progressStyle === "both");
  const showTopBar =
    form.progressEnabled &&
    (form.progressStyle === "top-bar" || form.progressStyle === "both");
  const hasText = form.buttonText.trim().length > 0;

  const previewVisible =
    form.active && (alwaysShowPreview || previewScrollPct >= 20);

  let btnTransform = "translateY(0) scale(1)";
  if (!previewVisible) {
    if (form.entranceAnimation === "slide-up") btnTransform = "translateY(18px)";
    else if (form.entranceAnimation === "scale") btnTransform = "scale(0.75)";
  } else if (previewHovered) {
    if (form.hoverEffect === "lift") btnTransform = "translateY(-4px)";
    else if (form.hoverEffect === "scale") btnTransform = "scale(1.08)";
    else if (form.hoverEffect === "pulse") btnTransform = "scale(1.05)";
  }

  return (
    <Page
      title="TopMint – Back to Top"
      subtitle="Customize your floating back-to-top button, scroll threshold, animations, and reading progress indicator."
      primaryAction={{
        content: isSaving ? "Saving..." : "Save settings",
        onAction: handleSave,
        loading: isSaving,
      }}
      secondaryActions={[
        {
          content: "Enable in Theme Editor",
          url: themeEditorUrl,
          external: true,
        },
      ]}
    >
      <BlockStack gap="500">
        {showBanner && actionData?.ok && (
          <Banner
            title="Back to Top settings saved"
            tone="success"
            onDismiss={() => setShowBanner(false)}
          >
            <p>
              Your changes are live. Make sure the{" "}
              <strong>TopMint Back to Top</strong> app embed is toggled ON in{" "}
              <a href={themeEditorUrl} target="_blank" rel="noreferrer">
                Theme Editor &rarr; App embeds
              </a>
              .
            </p>
          </Banner>
        )}

        {showBanner && actionData?.ok === false && (
          <Banner
            title="Could not save settings"
            tone="critical"
            onDismiss={() => setShowBanner(false)}
          >
            <p>{actionData.error}</p>
          </Banner>
        )}

        <Card>
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center" wrap>
              <InlineStack gap="200" blockAlign="center">
                <Text as="h2" variant="headingMd">
                  Interactive Storefront Preview
                </Text>
                <Badge tone={form.active ? "success" : "subdued"}>
                  {form.active ? "Active" : "Disabled"}
                </Badge>
                <Badge tone="info">{`Progress: ${previewScrollPct}%`}</Badge>
              </InlineStack>

              <InlineStack gap="200" blockAlign="center">
                <Button size="slim" onClick={() => scrollPreviewTo(0)}>
                  Top
                </Button>
                <Button size="slim" onClick={() => scrollPreviewTo(0.5)}>
                  50%
                </Button>
                <Button size="slim" onClick={() => scrollPreviewTo(1)}>
                  Bottom
                </Button>
                <Checkbox
                  label="Keep visible"
                  checked={alwaysShowPreview}
                  onChange={setAlwaysShowPreview}
                />
              </InlineStack>
            </InlineStack>

            <Box
              borderWidth="025"
              borderColor="border"
              borderRadius="200"
              overflowX="hidden"
              overflowY="hidden"
            >
              <div style={{ position: "relative", backgroundColor: "#f9fafb" }}>
                {showTopBar && form.active && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: `${form.progressHeight}px`,
                      backgroundColor: form.progressTrackColor,
                      zIndex: 10,
                    }}
                  >
                    <div
                      style={{
                        width: `${previewScrollPct}%`,
                        height: "100%",
                        backgroundColor: form.progressColor,
                        transition: "width 0.08s linear",
                      }}
                    />
                  </div>
                )}

                <div
                  ref={previewRef}
                  onScroll={handlePreviewScroll}
                  style={{
                    height: "280px",
                    overflowY: "auto",
                    padding: "20px 24px 36px",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "14px 20px",
                      marginBottom: "18px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      color: "#6b7280",
                      fontSize: "12px",
                    }}
                  >
                    <strong style={{ color: "#111827", fontSize: "14px" }}>
                      YOUR STORE
                    </strong>
                    <span>Home &nbsp;&nbsp; Shop &nbsp;&nbsp; Journal</span>
                    <span>Cart (0)</span>
                  </div>

                  {[1, 2, 3, 4].map((idx) => (
                    <div
                      key={idx}
                      style={{
                        background: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        padding: "18px",
                        marginBottom: "14px",
                      }}
                    >
                      <div
                        style={{
                          height: "12px",
                          width: idx % 2 === 0 ? "42%" : "58%",
                          backgroundColor: "#e5e7eb",
                          borderRadius: "4px",
                          marginBottom: "10px",
                        }}
                      />
                      <div
                        style={{
                          height: "9px",
                          width: "92%",
                          backgroundColor: "#f3f4f6",
                          borderRadius: "4px",
                          marginBottom: "6px",
                        }}
                      />
                      <div
                        style={{
                          height: "9px",
                          width: "80%",
                          backgroundColor: "#f3f4f6",
                          borderRadius: "4px",
                          marginBottom: "12px",
                        }}
                      />
                      <div
                        style={{
                          height: "56px",
                          backgroundColor: "#f3f4f6",
                          borderRadius: "6px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#9ca3af",
                          fontSize: "12px",
                        }}
                      >
                        Scroll inside this preview to test progress &amp; click the button to return to top
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => scrollPreviewTo(0)}
                  onMouseEnter={() => setPreviewHovered(true)}
                  onMouseLeave={() => setPreviewHovered(false)}
                  aria-label="Preview Back to Top"
                  style={{
                    position: "absolute",
                    bottom: `${Math.min(form.offsetY, 48)}px`,
                    ...(form.position === "bottom-left"
                      ? { left: `${Math.min(form.offsetX, 48)}px` }
                      : { right: `${Math.min(form.offsetX, 48)}px` }),
                    width: hasText ? "auto" : `${sizePx}px`,
                    minWidth: `${sizePx}px`,
                    height: `${sizePx}px`,
                    padding: hasText ? "0 16px" : 0,
                    borderRadius,
                    backgroundColor: form.bgColor,
                    color: form.iconColor,
                    border: `${form.borderWidth}px solid ${form.borderColor}`,
                    boxShadow: shadowCss,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    cursor: "pointer",
                    opacity: previewVisible ? 1 : 0,
                    pointerEvents: previewVisible ? "auto" : "none",
                    transform: btnTransform,
                    transition:
                      form.entranceAnimation === "none"
                        ? "none"
                        : "opacity 0.25s ease, transform 0.25s ease",
                    zIndex: 12,
                  }}
                >
                  {showRing && (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        pointerEvents: "none",
                        transform:
                          form.shape === "circle" && !hasText
                            ? "rotate(-90deg)"
                            : "none",
                      }}
                    >
                      {form.shape === "circle" && !hasText ? (
                        <>
                          <circle
                            cx="50"
                            cy="50"
                            r="46"
                            pathLength="100"
                            fill="none"
                            stroke={form.progressTrackColor}
                            strokeWidth="5"
                            opacity="0.45"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="46"
                            pathLength="100"
                            fill="none"
                            stroke={form.progressColor}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeDasharray="100"
                            strokeDashoffset={100 - previewScrollPct}
                          />
                        </>
                      ) : (
                        <>
                          <rect
                            x="3"
                            y="3"
                            width="94"
                            height="94"
                            rx={
                              form.shape === "square"
                                ? "0"
                                : form.shape === "rounded"
                                ? "22"
                                : "47"
                            }
                            ry={
                              form.shape === "square"
                                ? "0"
                                : form.shape === "rounded"
                                ? "22"
                                : "47"
                            }
                            pathLength="100"
                            fill="none"
                            stroke={form.progressTrackColor}
                            strokeWidth="5"
                            opacity="0.45"
                          />
                          <rect
                            x="3"
                            y="3"
                            width="94"
                            height="94"
                            rx={
                              form.shape === "square"
                                ? "0"
                                : form.shape === "rounded"
                                ? "22"
                                : "47"
                            }
                            ry={
                              form.shape === "square"
                                ? "0"
                                : form.shape === "rounded"
                                ? "22"
                                : "47"
                            }
                            pathLength="100"
                            fill="none"
                            stroke={form.progressColor}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeDasharray="100"
                            strokeDashoffset={100 - previewScrollPct}
                          />
                        </>
                      )}
                    </svg>
                  )}

                  <span
                    style={{
                      position: "relative",
                      zIndex: 2,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    {renderIcon(form.icon, iconPx)}
                    {hasText && <span>{form.buttonText}</span>}
                  </span>

                  {form.showPercentage && previewHovered && (
                    <span
                      style={{
                        position: "absolute",
                        bottom: "calc(100% + 6px)",
                        left: "50%",
                        transform: "translateX(-50%)",
                        backgroundColor: "#111827",
                        color: "#ffffff",
                        fontSize: "11px",
                        fontWeight: 600,
                        lineHeight: 1,
                        padding: "4px 6px",
                        borderRadius: "6px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {previewScrollPct}%
                    </span>
                  )}
                </button>
              </div>
            </Box>
          </BlockStack>
        </Card>

        <Layout>
          <Layout.Section>
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Visibility, Scroll Distance &amp; Animations
                  </Text>

                  <Checkbox
                    label="Enable Back to Top button on storefront"
                    checked={form.active}
                    onChange={(val) => updateField("active", val)}
                  />

                  <InlineStack gap="400" wrap>
                    <Checkbox
                      label="Show on desktop"
                      checked={form.showOnDesktop}
                      onChange={(val) => updateField("showOnDesktop", val)}
                    />
                    <Checkbox
                      label="Show on mobile"
                      checked={form.showOnMobile}
                      onChange={(val) => updateField("showOnMobile", val)}
                    />
                  </InlineStack>

                  <Divider />

                  <BlockStack gap="200">
                    <TextField
                      label="Show button after scrolling (px)"
                      type="number"
                      min={0}
                      max={5000}
                      value={String(form.showAfterPx)}
                      onChange={(val) =>
                        updateField("showAfterPx", Number(val) || 0)
                      }
                      helpText="How far a visitor must scroll down before the button appears."
                      autoComplete="off"
                    />
                    <InlineStack gap="200" wrap>
                      {DISTANCE_PRESETS.map((px) => (
                        <Button
                          key={px}
                          size="slim"
                          pressed={form.showAfterPx === px}
                          onClick={() => updateField("showAfterPx", px)}
                        >
                          {`${px}px`}
                        </Button>
                      ))}
                    </InlineStack>
                  </BlockStack>

                  <Divider />

                  <InlineStack gap="400" wrap>
                    <div style={{ flex: "1 1 180px" }}>
                      <Select
                        label="Scroll animation"
                        options={[
                          { label: "Smooth scroll", value: "smooth" },
                          { label: "Instant jump", value: "instant" },
                        ]}
                        value={form.scrollBehavior}
                        onChange={(val) => updateField("scrollBehavior", val)}
                      />
                    </div>
                    <div style={{ flex: "1 1 180px" }}>
                      <Select
                        label="Entrance animation"
                        options={[
                          { label: "Fade in", value: "fade" },
                          { label: "Slide up", value: "slide-up" },
                          { label: "Scale in", value: "scale" },
                          { label: "None", value: "none" },
                        ]}
                        value={form.entranceAnimation}
                        onChange={(val) =>
                          updateField("entranceAnimation", val)
                        }
                      />
                    </div>
                    <div style={{ flex: "1 1 180px" }}>
                      <Select
                        label="Hover effect"
                        options={[
                          { label: "Lift up", value: "lift" },
                          { label: "Scale up", value: "scale" },
                          { label: "Gentle pulse", value: "pulse" },
                          { label: "None", value: "none" },
                        ]}
                        value={form.hoverEffect}
                        onChange={(val) => updateField("hoverEffect", val)}
                      />
                    </div>
                  </InlineStack>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Reading Progress Indicator
                  </Text>

                  <Checkbox
                    label="Show reading progress indicator"
                    checked={form.progressEnabled}
                    onChange={(val) => updateField("progressEnabled", val)}
                  />

                  {form.progressEnabled && (
                    <>
                      <Select
                        label="Progress display style"
                        options={[
                          {
                            label: "Circular ring around button",
                            value: "ring",
                          },
                          { label: "Top viewport progress bar", value: "top-bar" },
                          { label: "Both ring and top bar", value: "both" },
                        ]}
                        value={form.progressStyle}
                        onChange={(val) => updateField("progressStyle", val)}
                      />

                      <BlockStack gap="300">
                        {PROGRESS_COLOR_FIELDS.map(({ key, label }) => (
                          <div
                            key={key}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "12px",
                            }}
                          >
                            <Text as="span" variant="bodyMd">
                              {label}
                            </Text>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                width: "112px",
                                flexShrink: 0,
                              }}
                            >
                              <input
                                type="color"
                                value={form[key]}
                                onChange={(e) =>
                                  updateField(key, e.target.value)
                                }
                                style={{
                                  width: "32px",
                                  height: "32px",
                                  border: "1px solid #d1d5db",
                                  borderRadius: "6px",
                                  cursor: "pointer",
                                  padding: "2px",
                                  backgroundColor: "#ffffff",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily:
                                    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                  fontSize: "13px",
                                  color: "#6b7280",
                                  textTransform: "lowercase",
                                }}
                              >
                                {form[key]}
                              </span>
                            </div>
                          </div>
                        ))}
                      </BlockStack>

                      {(form.progressStyle === "top-bar" ||
                        form.progressStyle === "both") && (
                        <TextField
                          label="Top progress bar height (px)"
                          type="number"
                          min={2}
                          max={8}
                          value={String(form.progressHeight)}
                          onChange={(val) =>
                            updateField("progressHeight", Number(val) || 3)
                          }
                          autoComplete="off"
                        />
                      )}
                    </>
                  )}

                  <Checkbox
                    label="Show scroll percentage tooltip on hover"
                    checked={form.showPercentage}
                    onChange={(val) => updateField("showPercentage", val)}
                  />
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Position &amp; Spacing
                  </Text>

                  <Select
                    label="Screen corner"
                    options={[
                      { label: "Bottom right", value: "bottom-right" },
                      { label: "Bottom left", value: "bottom-left" },
                    ]}
                    value={form.position}
                    onChange={(val) => updateField("position", val)}
                  />

                  <InlineStack gap="400" wrap>
                    <div style={{ flex: "1 1 140px" }}>
                      <TextField
                        label="Side offset (px)"
                        type="number"
                        min={0}
                        max={160}
                        value={String(form.offsetX)}
                        onChange={(val) =>
                          updateField("offsetX", Number(val) || 0)
                        }
                        autoComplete="off"
                      />
                    </div>
                    <div style={{ flex: "1 1 140px" }}>
                      <TextField
                        label="Bottom offset (px)"
                        type="number"
                        min={0}
                        max={200}
                        value={String(form.offsetY)}
                        onChange={(val) =>
                          updateField("offsetY", Number(val) || 0)
                        }
                        autoComplete="off"
                      />
                    </div>
                    <div style={{ flex: "1 1 140px" }}>
                      <TextField
                        label="Z-index"
                        type="number"
                        min={10}
                        max={99999}
                        value={String(form.zIndex)}
                        onChange={(val) =>
                          updateField("zIndex", Number(val) || 999)
                        }
                        autoComplete="off"
                      />
                    </div>
                  </InlineStack>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">
                  Button Design &amp; Style
                </Text>

                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Quick style presets
                  </Text>
                  <InlineStack gap="200" wrap>
                    {COLOR_PRESETS.map((preset) => (
                      <Button
                        key={preset.name}
                        size="slim"
                        onClick={() => applyPreset(preset)}
                      >
                        {preset.name}
                      </Button>
                    ))}
                  </InlineStack>
                </BlockStack>

                <Divider />

                <Select
                  label="Icon"
                  options={[
                    { label: "Arrow up", value: "arrow-up" },
                    { label: "Chevron up", value: "chevron-up" },
                    { label: "Double chevron", value: "double-chevron" },
                    { label: "Triangle up", value: "triangle-up" },
                  ]}
                  value={form.icon}
                  onChange={(val) => updateField("icon", val)}
                />

                <TextField
                  label="Button label (optional)"
                  value={form.buttonText}
                  onChange={(val) => updateField("buttonText", val)}
                  placeholder="e.g. Top"
                  maxLength={16}
                  helpText="Leave empty for an icon-only button."
                  autoComplete="off"
                />

                <Select
                  label="Shape"
                  options={[
                    { label: "Circle / Pill", value: "circle" },
                    { label: "Rounded square", value: "rounded" },
                    { label: "Sharp square", value: "square" },
                  ]}
                  value={form.shape}
                  onChange={(val) => updateField("shape", val)}
                />

                <Select
                  label="Size"
                  options={[
                    { label: "Small (40px)", value: "small" },
                    { label: "Medium (48px)", value: "medium" },
                    { label: "Large (56px)", value: "large" },
                  ]}
                  value={form.size}
                  onChange={(val) => updateField("size", val)}
                />

                <Select
                  label="Shadow"
                  options={[
                    { label: "None", value: "none" },
                    { label: "Soft", value: "soft" },
                    { label: "Strong", value: "strong" },
                  ]}
                  value={form.shadow}
                  onChange={(val) => updateField("shadow", val)}
                />

                <TextField
                  label="Border width (px)"
                  type="number"
                  min={0}
                  max={6}
                  value={String(form.borderWidth)}
                  onChange={(val) =>
                    updateField("borderWidth", Number(val) || 0)
                  }
                  autoComplete="off"
                />

                <Divider />

                <BlockStack gap="300">
                  {COLOR_FIELDS.map(({ key, label }) => (
                    <div
                      key={key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <Text as="span" variant="bodyMd">
                        {label}
                      </Text>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          width: "112px",
                          flexShrink: 0,
                        }}
                      >
                        <input
                          type="color"
                          value={form[key]}
                          onChange={(e) => updateField(key, e.target.value)}
                          style={{
                            width: "32px",
                            height: "32px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            cursor: "pointer",
                            padding: "2px",
                            backgroundColor: "#ffffff",
                          }}
                        />
                        <span
                          style={{
                            fontFamily:
                              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                            fontSize: "13px",
                            color: "#6b7280",
                            textTransform: "lowercase",
                          }}
                        >
                          {form[key]}
                        </span>
                      </div>
                    </div>
                  ))}
                </BlockStack>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
