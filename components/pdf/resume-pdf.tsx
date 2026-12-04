import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { ResumeData } from "@/lib/types";

interface PDFProps {
  data: ResumeData;
}

// Map fonts to PDF built-in standard fonts to guarantee fast, network-free compilation
const getPdfFont = (fontFamily: string) => {
  if (fontFamily === "font-serif") return "Times-Roman";
  if (fontFamily === "font-mono") return "Courier";
  return "Helvetica";
};

const getPdfFontBold = (fontFamily: string) => {
  if (fontFamily === "font-serif") return "Times-Bold";
  if (fontFamily === "font-mono") return "Courier-Bold";
  return "Helvetica-Bold";
};

const getPdfFontItalic = (fontFamily: string) => {
  if (fontFamily === "font-serif") return "Times-Italic";
  if (fontFamily === "font-mono") return "Courier-Oblique"; // Courier italic
  return "Helvetica-Oblique";
};

// react-pdf converts rgba() to 8-digit hex (#RRGGBBAA), but its PDF writer only
// understands 6-digit hex, so translucent colors render as garbage (neon green).
// Instead, pre-blend white over the background into a solid 6-digit hex color.
const parseHex = (hex: string): [number, number, number] | null => {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split("").map((c) => c + c).join("");
  if (h.length === 8) h = h.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
};

const whiteOver = (bg: string, alpha: number): string => {
  const rgb = parseHex(bg) ?? [0, 0, 0];
  return (
    "#" +
    rgb
      .map((c) => Math.round(c + (255 - c) * alpha).toString(16).padStart(2, "0"))
      .join("")
  );
};

// Size mapping
const fontSizes = {
  sm: { text: 9, sub: 10, title: 18, heading: 11, lineGap: 3 },
  md: { text: 10, sub: 11, title: 22, heading: 12, lineGap: 4 },
  lg: { text: 11, sub: 12, title: 26, heading: 14, lineGap: 5 },
};

export function ResumePDF({ data }: PDFProps) {
  const selectedFont = getPdfFont(data.fontFamily);
  const selectedFontBold = getPdfFontBold(data.fontFamily);
  const selectedFontItalic = getPdfFontItalic(data.fontFamily);
  const size = fontSizes[data.fontSize] || fontSizes.md;
  const theme = parseHex(data.themeColor || "") ? data.themeColor : "#4f46e5";
  // Solid equivalents of translucent white on the theme-colored sidebar
  const onTheme = (alpha: number) => whiteOver(theme, alpha);
  const badgeBg = onTheme(0.2);

  // Filter sections
  const activeSections = data.sections.filter((s) => s.enabled);

  // Helper for bullet list split
  const renderBullets = (desc?: string, color = "#4b5563") => {
    if (!desc) return null;
    const lines = desc.split("\n").filter(Boolean);
    return lines.map((line, idx) => (
      <View key={idx} style={{ flexDirection: "row", marginTop: 2, paddingLeft: 6 }}>
        <Text style={{ fontSize: size.text - 1, color, marginRight: 4 }}>•</Text>
        <Text style={{ fontSize: size.text - 1, color, flex: 1, fontFamily: selectedFont }}>
          {line.trim()}
        </Text>
      </View>
    ));
  };

  const isCenterHeader = data.headerAlign === "center";
  const isRightHeader = data.headerAlign === "right";

  // StyleSheet definitions
  const styles = StyleSheet.create({
    page: {
      padding: 30,
      backgroundColor: "#ffffff",
      fontFamily: selectedFont,
      fontSize: size.text,
      color: "#1f2937",
    },
    // CLASSIC
    classicHeader: {
      borderBottomWidth: 1.5,
      borderBottomColor: "#111827",
      paddingBottom: 10,
      marginBottom: 15,
      textAlign: isCenterHeader ? "center" : isRightHeader ? "right" : "left",
    },
    classicName: {
      fontSize: size.title,
      fontFamily: selectedFontBold,
      color: "#111827",
      textTransform: "uppercase",
      letterSpacing: 1,
    },
    classicContact: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: isCenterHeader ? "center" : isRightHeader ? "flex-end" : "flex-start",
      gap: 6,
      marginTop: 5,
      fontSize: size.text - 1,
      color: "#4b5563",
    },
    classicSectionHeading: {
      fontSize: size.heading,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      borderBottomWidth: 1,
      borderBottomColor: theme,
      paddingBottom: 2,
      marginTop: 15,
      marginBottom: 6,
      color: theme,
    },
    classicItemRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      fontFamily: selectedFontBold,
      color: "#111827",
      marginTop: 6,
    },
    classicItemSubtitle: {
      flexDirection: "row",
      justifyContent: "space-between",
      fontFamily: selectedFontItalic,
      color: "#374151",
      fontSize: size.text - 0.5,
      marginTop: 2,
    },

    // MODERN & CREATIVE SPLIT LAYOUTS
    modernContainer: {
      flexDirection: "row",
      minHeight: "100%",
      width: "100%",
    },
    // Painted on every page so the sidebar colour reaches the bottom edge, even when content spills onto page 2
    sidebarBackdrop: {
      position: "absolute",
      top: 0,
      left: 0,
      bottom: 0,
      backgroundColor: theme,
    },
    modernSidebar: {
      width: "33%",
      backgroundColor: theme,
      padding: 20,
      color: "#ffffff",
    },
    modernMain: {
      width: "67%",
      padding: 25,
      backgroundColor: "#ffffff",
    },
    modernSidebarName: {
      fontSize: size.title - 4,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      color: "#ffffff",
      borderBottomWidth: 1,
      borderBottomColor: onTheme(0.2),
      paddingBottom: 6,
      marginBottom: 15,
    },
    modernSidebarHeading: {
      fontSize: size.heading - 2,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      color: "#ffffff",
      borderBottomWidth: 1,
      borderBottomColor: onTheme(0.15),
      paddingBottom: 2,
      marginTop: 15,
      marginBottom: 6,
    },
    modernSidebarItem: {
      marginBottom: 8,
      fontSize: size.text - 1,
    },
    modernMainHeading: {
      fontSize: size.heading,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      borderBottomWidth: 1.5,
      borderBottomColor: theme,
      paddingBottom: 3,
      marginTop: 15,
      marginBottom: 8,
      color: theme,
    },

    // PROFESSIONAL
    profBanner: {
      backgroundColor: "#111827",
      margin: -30,
      marginBottom: 20,
      padding: 25,
      color: "#ffffff",
    },
    profName: {
      fontSize: size.title - 2,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      color: "#ffffff",
    },
    profContact: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginTop: 6,
      fontSize: size.text - 1.5,
      color: "#9ca3af",
    },
    profSectionHeading: {
      fontSize: size.heading,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      borderLeftWidth: 3,
      borderLeftColor: theme,
      paddingLeft: 6,
      marginTop: 15,
      marginBottom: 8,
      color: "#111827",
    },

    // COMPACT
    compactHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      borderBottomWidth: 1,
      borderBottomColor: "#e5e7eb",
      paddingBottom: 6,
      marginBottom: 8,
    },
    compactSectionHeading: {
      fontSize: size.heading - 1,
      fontFamily: selectedFontBold,
      textTransform: "uppercase",
      borderBottomWidth: 0.5,
      borderBottomColor: theme,
      paddingBottom: 1,
      marginTop: 8,
      marginBottom: 4,
      color: theme,
    },
  });

  /* ==========================================================
     CLASSIC PDF RENDER
     ========================================================== */
  if (data.template === "classic") {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          {/* Header */}
          <View style={styles.classicHeader}>
            <Text style={styles.classicName}>{data.personalInfo.name || "Your Name"}</Text>
            <View style={styles.classicContact}>
              {data.personalInfo.email && <Text>{data.personalInfo.email}</Text>}
              {data.personalInfo.phone && <Text>• {data.personalInfo.phone}</Text>}
              {data.personalInfo.location && <Text>• {data.personalInfo.location}</Text>}
              {data.personalInfo.linkedin && <Text>• {data.personalInfo.linkedin}</Text>}
              {data.personalInfo.website && <Text>• {data.personalInfo.website}</Text>}
            </View>
          </View>

          {/* Summary */}
          {data.personalInfo.summary && (
            <View>
              <Text style={styles.classicSectionHeading}>Professional Summary</Text>
              <Text style={{ lineHeight: 1.3, color: "#374151" }}>
                {data.personalInfo.summary}
              </Text>
            </View>
          )}

          {/* Sections */}
          {activeSections.map((section) => (
            <View key={section.id}>
              <Text style={styles.classicSectionHeading}>{section.title}</Text>
              {section.items.map((item) => (
                <View key={item.id} style={{ marginBottom: 8 }}>
                  <View style={styles.classicItemRow}>
                    <Text style={{ fontFamily: selectedFontBold }}>{item.title}</Text>
                    {item.startDate && (
                      <Text style={{ fontSize: size.text - 1, fontFamily: selectedFont }}>
                        {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                      </Text>
                    )}
                  </View>
                  <View style={styles.classicItemSubtitle}>
                    <Text>{item.subtitle}</Text>
                    <Text style={{ fontSize: size.text - 1 }}>{item.location}</Text>
                  </View>
                  {item.url && (
                    <Text style={{ fontSize: size.text - 2, color: "#9ca3af", marginTop: 2 }}>
                      {item.url}
                    </Text>
                  )}
                  {renderBullets(item.description, "#4b5563")}
                </View>
              ))}
            </View>
          ))}
        </Page>
      </Document>
    );
  }

  /* ==========================================================
     MODERN PDF RENDER (Split layout)
     ========================================================== */
  if (data.template === "modern") {
    const sidebarSectionTypes = ["skills", "certifications", "education"];
    const sidebarSections = activeSections.filter((s) => sidebarSectionTypes.includes(s.type));
    const mainSections = activeSections.filter((s) => !sidebarSectionTypes.includes(s.type));

    return (
      <Document>
        <Page size="A4" style={[styles.page, { padding: 0 }]}>
          <View fixed style={[styles.sidebarBackdrop, { width: "33%" }]} />
          <View style={styles.modernContainer}>
            {/* Sidebar */}
            <View style={styles.modernSidebar}>
              <Text style={styles.modernSidebarName}>{data.personalInfo.name || "Your Name"}</Text>

              {/* Contact */}
              <View style={{ gap: 4, marginBottom: 15 }}>
                <Text style={{ fontSize: size.text - 2, fontFamily: selectedFontBold, textTransform: "uppercase", color: onTheme(0.7) }}>Contact</Text>
                {data.personalInfo.email && <Text style={{ fontSize: size.text - 1.5 }}>Email: {data.personalInfo.email}</Text>}
                {data.personalInfo.phone && <Text style={{ fontSize: size.text - 1.5 }}>Phone: {data.personalInfo.phone}</Text>}
                {data.personalInfo.location && <Text style={{ fontSize: size.text - 1.5 }}>Loc: {data.personalInfo.location}</Text>}
                {data.personalInfo.linkedin && <Text style={{ fontSize: size.text - 1.5 }}>LinkedIn: {data.personalInfo.linkedin}</Text>}
                {data.personalInfo.website && <Text style={{ fontSize: size.text - 1.5 }}>Web: {data.personalInfo.website}</Text>}
              </View>

              {/* Sidebar Sections */}
              {sidebarSections.map((section) => (
                <View key={section.id} style={{ marginBottom: 10 }}>
                  <Text style={styles.modernSidebarHeading}>{section.title}</Text>
                  {section.type === "skills" ? (
                    <Text style={{ fontSize: size.text - 1.5, lineHeight: 1.3 }}>
                      {section.items[0]?.description}
                    </Text>
                  ) : (
                    section.items.map((item) => (
                      <View key={item.id} style={{ marginBottom: 4 }}>
                        <Text style={{ fontSize: size.text - 1, fontFamily: selectedFontBold }}>{item.title}</Text>
                        {item.subtitle && <Text style={{ fontSize: size.text - 1.5, color: onTheme(0.8) }}>{item.subtitle}</Text>}
                        {item.startDate && (
                          <Text style={{ fontSize: size.text - 2, color: onTheme(0.6) }}>
                            {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                          </Text>
                        )}
                      </View>
                    ))
                  )}
                </View>
              ))}
            </View>

            {/* Main Content */}
            <View style={styles.modernMain}>
              {/* Summary */}
              {data.personalInfo.summary && (
                <View style={{ marginBottom: 10 }}>
                  <Text style={styles.modernMainHeading}>About Me</Text>
                  <Text style={{ fontSize: size.text - 0.5, lineHeight: 1.3, color: "#4b5563" }}>
                    {data.personalInfo.summary}
                  </Text>
                </View>
              )}

              {/* Main Sections */}
              {mainSections.map((section) => (
                <View key={section.id} style={{ marginBottom: 12 }}>
                  <Text style={styles.modernMainHeading}>{section.title}</Text>
                  {section.items.map((item) => (
                    <View key={item.id} style={{ marginBottom: 8 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontFamily: selectedFontBold, fontSize: size.text }}>{item.title}</Text>
                        {item.startDate && (
                          <Text style={{ fontSize: size.text - 1.5, color: "#6b7280" }}>
                            {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                          </Text>
                        )}
                      </View>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 1 }}>
                        <Text style={{ fontFamily: selectedFontItalic, fontSize: size.text - 1, color: "#4b5563" }}>{item.subtitle}</Text>
                        <Text style={{ fontSize: size.text - 1.5, color: "#6b7280" }}>{item.location}</Text>
                      </View>
                      {item.url && (
                        <Text style={{ fontSize: size.text - 2, color: "#9ca3af", marginTop: 2 }}>
                          {item.url}
                        </Text>
                      )}
                      {renderBullets(item.description, "#4b5563")}
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  /* ==========================================================
     CREATIVE PDF RENDER (Initials badge & custom columns)
     ========================================================== */
  if (data.template === "creative") {
    const sidebarSectionTypes = ["skills", "certifications"];
    const sidebarSections = activeSections.filter((s) => sidebarSectionTypes.includes(s.type));
    const mainSections = activeSections.filter((s) => !sidebarSectionTypes.includes(s.type));

    const initials = data.personalInfo.name
      ? data.personalInfo.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .substring(0, 2)
          .toUpperCase()
      : "JS";

    return (
      <Document>
        <Page size="A4" style={[styles.page, { padding: 0 }]}>
          <View fixed style={[styles.sidebarBackdrop, { width: "35%" }]} />
          <View style={styles.modernContainer}>
            {/* Sidebar */}
            <View style={[styles.modernSidebar, { width: "35%", alignItems: "center", paddingTop: 30 }]}>
              {/* Initials Badge */}
              <View style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: badgeBg,
                borderWidth: 2,
                borderColor: whiteOver(badgeBg, 0.4),
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 20
              }}>
                <Text style={{ fontSize: 18, fontFamily: selectedFontBold, color: "#ffffff" }}>
                  {initials}
                </Text>
              </View>

              <Text style={[styles.modernSidebarName, { borderBottomWidth: 0, textAlign: "center", marginBottom: 20 }]}>
                {data.personalInfo.name || "Your Name"}
              </Text>

              {/* Contact */}
              <View style={{ gap: 4, marginBottom: 15, width: "100%" }}>
                <Text style={{ fontSize: size.text - 2, fontFamily: selectedFontBold, textTransform: "uppercase", color: onTheme(0.7), borderBottomWidth: 1, borderBottomColor: onTheme(0.2), paddingBottom: 2, marginBottom: 4 }}>Contact</Text>
                {data.personalInfo.email && <Text style={{ fontSize: size.text - 1.5 }}>Email: {data.personalInfo.email}</Text>}
                {data.personalInfo.phone && <Text style={{ fontSize: size.text - 1.5 }}>Phone: {data.personalInfo.phone}</Text>}
                {data.personalInfo.location && <Text style={{ fontSize: size.text - 1.5 }}>Loc: {data.personalInfo.location}</Text>}
                {data.personalInfo.linkedin && <Text style={{ fontSize: size.text - 1.5 }}>LinkedIn: {data.personalInfo.linkedin}</Text>}
                {data.personalInfo.website && <Text style={{ fontSize: size.text - 1.5 }}>Web: {data.personalInfo.website}</Text>}
              </View>

              {/* Sidebar Sections */}
              {sidebarSections.map((section) => (
                <View key={section.id} style={{ marginBottom: 10, width: "100%" }}>
                  <Text style={styles.modernSidebarHeading}>{section.title}</Text>
                  {section.type === "skills" ? (
                    <Text style={{ fontSize: size.text - 1.5, lineHeight: 1.3 }}>
                      {section.items[0]?.description}
                    </Text>
                  ) : (
                    section.items.map((item) => (
                      <View key={item.id} style={{ marginBottom: 4 }}>
                        <Text style={{ fontSize: size.text - 1, fontFamily: selectedFontBold }}>{item.title}</Text>
                        {item.subtitle && <Text style={{ fontSize: size.text - 1.5, color: onTheme(0.8) }}>{item.subtitle}</Text>}
                        {item.startDate && (
                          <Text style={{ fontSize: size.text - 2, color: onTheme(0.6) }}>
                            {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                          </Text>
                        )}
                      </View>
                    ))
                  )}
                </View>
              ))}
            </View>

            {/* Main Content */}
            <View style={[styles.modernMain, { width: "65%" }]}>
              {/* Summary */}
              {data.personalInfo.summary && (
                <View style={{ marginBottom: 10 }}>
                  <Text style={styles.modernMainHeading}>About Me</Text>
                  <Text style={{ fontSize: size.text - 0.5, lineHeight: 1.3, color: "#4b5563" }}>
                    {data.personalInfo.summary}
                  </Text>
                </View>
              )}

              {/* Main Sections */}
              {mainSections.map((section) => (
                <View key={section.id} style={{ marginBottom: 12 }}>
                  <Text style={styles.modernMainHeading}>{section.title}</Text>
                  {section.items.map((item) => (
                    <View key={item.id} style={{ marginBottom: 8 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontFamily: selectedFontBold, fontSize: size.text }}>{item.title}</Text>
                        {item.startDate && (
                          <Text style={{ fontSize: size.text - 1.5, color: "#6b7280" }}>
                            {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                          </Text>
                        )}
                      </View>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 1 }}>
                        <Text style={{ fontFamily: selectedFontItalic, fontSize: size.text - 1, color: "#4b5563" }}>{item.subtitle}</Text>
                        <Text style={{ fontSize: size.text - 1.5, color: "#6b7280" }}>{item.location}</Text>
                      </View>
                      {item.url && (
                        <Text style={{ fontSize: size.text - 2, color: "#9ca3af", marginTop: 2 }}>
                          {item.url}
                        </Text>
                      )}
                      {renderBullets(item.description, "#4b5563")}
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  /* ==========================================================
     MINIMAL PDF RENDER
     ========================================================== */
  if (data.template === "minimal") {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          {/* Header */}
          <View style={{ marginBottom: 12, textAlign: isCenterHeader ? "center" : isRightHeader ? "right" : "left" }}>
            <Text style={{ fontSize: size.title - 2, fontFamily: selectedFontBold, color: "#111827" }}>
              {data.personalInfo.name || "Your Name"}
            </Text>
            <View style={[styles.classicContact, { marginTop: 3 }]}>
              {data.personalInfo.email && <Text>{data.personalInfo.email}</Text>}
              {data.personalInfo.phone && <Text>{data.personalInfo.phone}</Text>}
              {data.personalInfo.location && <Text>{data.personalInfo.location}</Text>}
              {data.personalInfo.linkedin && <Text>{data.personalInfo.linkedin}</Text>}
              {data.personalInfo.website && <Text>{data.personalInfo.website}</Text>}
            </View>
          </View>

          {/* Summary */}
          {data.personalInfo.summary && (
            <View style={{ borderTopWidth: 0.5, borderTopColor: "#e5e7eb", paddingTop: 8, marginBottom: 8 }}>
              <Text style={{ lineHeight: 1.3, color: "#4b5563" }}>{data.personalInfo.summary}</Text>
            </View>
          )}

          {/* Dynamic Sections */}
          {activeSections.map((section) => (
            <View key={section.id} style={{ borderTopWidth: 0.5, borderTopColor: "#e5e7eb", paddingTop: 8, marginBottom: 8 }}>
              <Text style={{ fontSize: size.text - 1.5, textTransform: "uppercase", color: "#9ca3af", fontFamily: selectedFontBold, marginBottom: 4 }}>
                {section.title}
              </Text>

              {section.items.map((item) => (
                <View key={item.id} style={{ marginBottom: 6 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: selectedFontBold, color: "#111827" }}>
                      {item.title} {item.subtitle ? `at ${item.subtitle}` : ""}
                    </Text>
                    {item.startDate && (
                      <Text style={{ fontSize: size.text - 2, color: "#9ca3af" }}>
                        {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                      </Text>
                    )}
                  </View>
                  {item.location && <Text style={{ fontSize: size.text - 2, color: "#9ca3af", marginTop: 1 }}>{item.location}</Text>}
                  {item.url && (
                    <Text style={{ fontSize: size.text - 2, color: "#9ca3af", marginTop: 2 }}>
                      {item.url}
                    </Text>
                  )}
                  {renderBullets(item.description, "#4b5563")}
                </View>
              ))}
            </View>
          ))}
        </Page>
      </Document>
    );
  }

  /* ==========================================================
     PROFESSIONAL PDF RENDER
     ========================================================== */
  if (data.template === "professional") {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          {/* Banner */}
          <View style={styles.profBanner}>
            <Text style={styles.profName}>{data.personalInfo.name || "Your Name"}</Text>
            <View style={styles.profContact}>
              {data.personalInfo.email && <Text>{data.personalInfo.email}</Text>}
              {data.personalInfo.phone && <Text>{data.personalInfo.phone}</Text>}
              {data.personalInfo.location && <Text>{data.personalInfo.location}</Text>}
              {data.personalInfo.linkedin && <Text>{data.personalInfo.linkedin}</Text>}
              {data.personalInfo.website && <Text>{data.personalInfo.website}</Text>}
            </View>
          </View>

          {/* Summary */}
          {data.personalInfo.summary && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.profSectionHeading}>Professional Summary</Text>
              <Text style={{ lineHeight: 1.3, color: "#374151" }}>{data.personalInfo.summary}</Text>
            </View>
          )}

          {/* Dynamic Sections */}
          {activeSections.map((section) => (
            <View key={section.id} style={{ marginTop: 10 }}>
              <Text style={styles.profSectionHeading}>{section.title}</Text>
              {section.items.map((item) => (
                <View key={item.id} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: selectedFontBold }}>{item.title}</Text>
                    {item.startDate && (
                      <Text style={{ fontSize: size.text - 1.5, color: "#4b5563" }}>
                        {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                      </Text>
                    )}
                  </View>
                  {item.subtitle && <Text style={{ fontFamily: selectedFontItalic, fontSize: size.text - 1, color: "#4b5563", marginTop: 1 }}>{item.subtitle}</Text>}
                  {item.url && (
                    <Text style={{ fontSize: size.text - 2, color: "#9ca3af", marginTop: 2 }}>
                      {item.url}
                    </Text>
                  )}

                  {section.type === "skills" ? (
                    <Text style={{ fontSize: size.text - 0.5, color: "#4b5563", marginTop: 2 }}>
                      {item.description}
                    </Text>
                  ) : (
                    renderBullets(item.description, "#4b5563")
                  )}
                </View>
              ))}
            </View>
          ))}
        </Page>
      </Document>
    );
  }

  /* ==========================================================
     COMPACT PDF RENDER
     ========================================================== */
  return (
    <Document>
      <Page size="A4" style={[styles.page, { padding: 20, fontSize: 8 }]}>
        {/* Header */}
        <View style={styles.compactHeader}>
          <View>
            <Text style={{ fontSize: 14, fontFamily: selectedFontBold, color: "#111827" }}>
              {data.personalInfo.name || "Your Name"}
            </Text>
            {data.personalInfo.summary && (
              <Text style={{ fontSize: 8, color: "#4b5563", marginTop: 2, maxWidth: 350 }}>
                {data.personalInfo.summary}
              </Text>
            )}
          </View>
          <View style={{ fontSize: 7.5, color: "#4b5563", gap: 1, alignItems: "flex-end" }}>
            {data.personalInfo.email && <Text>{data.personalInfo.email}</Text>}
            {data.personalInfo.phone && <Text>{data.personalInfo.phone}</Text>}
            {data.personalInfo.location && <Text>{data.personalInfo.location}</Text>}
            {data.personalInfo.linkedin && <Text>{data.personalInfo.linkedin}</Text>}
            {data.personalInfo.website && <Text>{data.personalInfo.website}</Text>}
          </View>
        </View>

        {/* Dynamic Sections */}
        {activeSections.map((section) => (
          <View key={section.id} style={{ marginBottom: 5 }}>
            <Text style={styles.compactSectionHeading}>{section.title}</Text>
            {section.items.map((item) => (
              <View key={item.id} style={{ marginBottom: 3 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <View style={{ flexDirection: "row" }}>
                    <Text style={{ fontFamily: selectedFontBold, fontSize: 8.5 }}>{item.title}</Text>
                    {item.subtitle && <Text style={{ fontSize: 8.5, color: "#4b5563" }}> | {item.subtitle}</Text>}
                  </View>
                  {item.startDate && (
                    <Text style={{ fontSize: 7.5, color: "#6b7280" }}>
                      {item.startDate} {item.endDate ? `- ${item.endDate}` : ""}
                    </Text>
                  )}
                </View>
                {item.url && (
                  <Text style={{ fontSize: 7, color: "#9ca3af", marginTop: 2 }}>
                    {item.url}
                  </Text>
                )}
                {renderBullets(item.description, "#4b5563")}
              </View>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
