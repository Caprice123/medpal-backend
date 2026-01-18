// Test script to validate the diagram JSON structure

const fullResponse = `
\`\`\`json
{
  "type": "excalidraw",
  "version": 2,
  "elements": [
    {
      "id": "mitokondria_rect_main",
      "type": "rectangle",
      "x": 250,
      "y": 50,
      "width": 150,
      "height": 60,
      "strokeColor": "#000000",
      "backgroundColor": "rgba(153, 204, 255, 0.4)",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "roundness": { "type": 2 },
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [
        { "id": "mitokondria_text", "type": "text" }
      ],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "A-aB3c4D",
      "isDeleted": false,
      "seed": 1684347781
    },
    {
      "id": "mitokondria_text",
      "type": "text",
      "x": 260,
      "y": 60,
      "width": 130,
      "height": 40,
      "text": "MITOKONDRIA",
      "fontSize": 16,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "mitokondria_rect_main",
      "strokeColor": "#000000",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "B-bC4d5E",
      "isDeleted": false,
      "seed": 1684347782
    },
    {
      "id": "pembangkit_energi_rect",
      "type": "rectangle",
      "x": 50,
      "y": 200,
      "width": 150,
      "height": 60,
      "strokeColor": "#000000",
      "backgroundColor": "rgba(255, 204, 153, 0.4)",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "roundness": { "type": 2 },
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [
        { "id": "pembangkit_energi_text", "type": "text" }
      ],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "C-cD5e6F",
      "isDeleted": false,
      "seed": 1684347783
    },
    {
      "id": "pembangkit_energi_text",
      "type": "text",
      "x": 60,
      "y": 210,
      "width": 130,
      "height": 40,
      "text": "Pembangkit\\nEnergi (ATP)",
      "fontSize": 16,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "pembangkit_energi_rect",
      "strokeColor": "#000000",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "D-dE5o8M",
      "isDeleted": false,
      "seed": 1684347784
    },
    {
      "id": "respirasi_seluler_rect",
      "type": "rectangle",
      "x": 250,
      "y": 200,
      "width": 150,
      "height": 60,
      "strokeColor": "#000000",
      "backgroundColor": "rgba(255, 153, 204, 0.4)",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "roundness": { "type": 2 },
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [
        { "id": "respirasi_seluler_text", "type": "text" }
      ],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "E-eF6p9N",
      "isDeleted": false,
      "seed": 1684347785
    },
    {
      "id": "respirasi_seluler_text",
      "type": "text",
      "x": 260,
      "y": 210,
      "width": 130,
      "height": 40,
      "text": "Respirasi\\nSeluler",
      "fontSize": 16,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "respirasi_seluler_rect",
      "strokeColor": "#000000",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "F-fG7q0O",
      "isDeleted": false,
      "seed": 1684347786
    },
    {
      "id": "dna_mitokondria_rect",
      "type": "rectangle",
      "x": 450,
      "y": 200,
      "width": 150,
      "height": 60,
      "strokeColor": "#000000",
      "backgroundColor": "rgba(204, 255, 153, 0.4)",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "roundness": { "type": 2 },
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [
        { "id": "dna_mitokondria_text", "type": "text" }
      ],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "G-gH8r1P",
      "isDeleted": false,
      "seed": 1684347787
    },
    {
      "id": "dna_mitokondria_text",
      "type": "text",
      "x": 460,
      "y": 210,
      "width": 130,
      "height": 40,
      "text": "DNA\\nMitokondria",
      "fontSize": 16,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "dna_mitokondria_rect",
      "strokeColor": "#000000",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "roughness": 1,
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "H-hI9s2Q",
      "isDeleted": false,
      "seed": 1684347788
    },
    {
      "id": "arrow_mito_pembangkit",
      "type": "arrow",
      "x": 0,
      "y": 0,
      "width": 0,
      "height": 0,
      "points": [[0, 0], [0, 0]],
      "startBinding": { "elementId": "mitokondria_rect_main", "focus": 0.5, "gap": 1 },
      "endBinding": { "elementId": "pembangkit_energi_rect", "focus": 0.5, "gap": 1 },
      "strokeColor": "#000000",
      "strokeWidth": 2,
      "roughness": 1,
      "startArrowhead": null,
      "endArrowhead": "arrow",
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "I-iJ0t3R",
      "isDeleted": false,
      "seed": 1684347789
    },
    {
      "id": "arrow_mito_respirasi",
      "type": "arrow",
      "x": 0,
      "y": 0,
      "width": 0,
      "height": 0,
      "points": [[0, 0], [0, 0]],
      "startBinding": { "elementId": "mitokondria_rect_main", "focus": 0.5, "gap": 1 },
      "endBinding": { "elementId": "respirasi_seluler_rect", "focus": 0.5, "gap": 1 },
      "strokeColor": "#000000",
      "strokeWidth": 2,
      "roughness": 1,
      "startArrowhead": null,
      "endArrowhead": "arrow",
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "J-jK1u4S",
      "isDeleted": false,
      "seed": 1684347790
    },
    {
      "id": "arrow_mito_dna",
      "type": "arrow",
      "x": 0,
      "y": 0,
      "width": 0,
      "height": 0,
      "points": [[0, 0], [0, 0]],
      "startBinding": { "elementId": "mitokondria_rect_main", "focus": 0.5, "gap": 1 },
      "endBinding": { "elementId": "dna_mitokondria_rect", "focus": 0.5, "gap": 1 },
      "strokeColor": "#000000",
      "strokeWidth": 2,
      "roughness": 1,
      "startArrowhead": null,
      "endArrowhead": "arrow",
      "locked": false,
      "opacity": 100,
      "angle": 0,
      "strokeSharpness": "sharp",
      "boundElements": [],
      "groupIds": [],
      "frameId": null,
      "updated": 1,
      "version": 1,
      "versionNonce": "K-kL2v5T",
      "isDeleted": false,
      "seed": 1684347791
    }
  ],
  "appState": {
    "viewBackgroundColor": "#ffffff",
    "gridSize": 20,
    "zenModeEnabled": false,
    "viewModeEnabled": false,
    "excalidrawActiveTool": {
      "type": "selection"
    },
    "currentItemStrokeColor": "#000000",
    "currentItemBackgroundColor": "transparent",
    "currentItemFillStyle": "hachure",
    "currentItemStrokeWidth": 1,
    "currentItemStrokeSharpness": "sharp",
    "currentItemRoughness": 1,
    "currentItemOpacity": 100,
    "currentItemFontFamily": 1,
    "currentItemFontSize": 20,
    "currentItemTextAlign": "left",
    "currentItemStartArrowhead": null,
    "currentItemEndArrowhead": "arrow",
    "scrollX": -300,
    "scrollY": -20,
    "zoom": {
      "value": 1
    },
    "theme": "light",
    "activeEmbeddable": null,
    "showHyperlinkPopup": false,
    "selectedElementIds": {},
    "previousSelectedElementIds": {},
    "shouldCacheIgnoreZoom": false,
    "toastMessage": null,
    "openMenu": null,
    "historySize": 100,
    "allowWorkspaceChanges": false,
    "currentChartType": "bar",
    "detachedElements": [],
    "lastPointerDownWith": "none",
    "scrolledOutside": false,
    "name": "Mitokondria Flowchart"
  },
  "files": {}
}
\`\`\`
`;

// Helper function to remove JSON comments (same as in generateDiagramService.js)
const removeJsonComments = (jsonString) => {
  // Remove single-line comments (// ...)
  let cleaned = jsonString.replace(/\/\/.*$/gm, '');
  // Remove multi-line comments (/* ... */)
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  // Remove trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
  return cleaned;
};

console.log('Testing diagram JSON validation...\n');

try {
  // Try to parse as JSON directly
  const cleanedResponse = removeJsonComments(fullResponse);
  const diagramData = JSON.parse(cleanedResponse);

  console.log('✅ Direct parse FAILED, trying markdown extraction...');
} catch (e) {
  console.log('❌ Direct parse failed (expected):', e.message);

  // Try to extract JSON from markdown code blocks
  try {
    const jsonMatch = fullResponse.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      const cleanedJson = removeJsonComments(jsonMatch[1]);
      const diagramData = JSON.parse(cleanedJson);

      console.log('\n✅ Markdown extraction SUCCESSFUL!');
      console.log('\nParsed structure:');
      console.log(`- Type: ${diagramData.type}`);
      console.log(`- Version: ${diagramData.version}`);
      console.log(`- Elements count: ${diagramData.elements.length}`);
      console.log(`- Has appState: ${!!diagramData.appState}`);
      console.log(`- Has files: ${!!diagramData.files}`);

      // Validate Excalidraw structure
      if (!diagramData.elements || !Array.isArray(diagramData.elements)) {
        console.log('\n❌ Invalid: Missing or invalid elements array');
      } else {
        console.log('\n✅ Valid Excalidraw structure!');
      }
    } else {
      console.log('\n❌ No JSON code block found');
    }
  } catch (e2) {
    console.log('\n❌ Markdown extraction failed:', e2.message);
  }
}
