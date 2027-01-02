// The V4 worker as a schematic. Connections were traced from the copper in Flappy-V4-Worker.kicad_pcb
// and match the firmware (step 12, reset 11, hall 5). The .kicad_sch still shows older pins.
const text = (x, y, s, a = "start", c = "pin") => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
const block = (id, x, y, w, h, inner) => `<g class="part" data-p="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>${inner}</g>`;
const wire = (to, d) => `<path class="net" data-w="${to}" d="${d}"/>`;
const gnd = (to, x, y) => wire(to, `M${x} ${y}v8M${x - 8} ${y + 8}h16M${x - 5} ${y + 12}h10M${x - 2} ${y + 16}h4`);
const five = (to, x, y) => wire(to, `M${x} ${y}v-14M${x - 7} ${y - 14}h14`) + text(x, y - 18, "5V", "middle", "flag");
const cap = (x, y) => `<g class="part" data-p="caps"><path class="plate" d="M${x - 9} ${y}h18M${x - 9} ${y + 5}h18"/><rect class="hit" x="${x - 12}" y="${y - 8}" width="58" height="22"/>${text(x + 14, y + 7, "100 µF")}</g>`;
const dot = (to, x, y) => `<circle class="node" data-w="${to}" cx="${x}" cy="${y}" r="2.6"/>`;

export const SCHEMATIC = [
  // 12 volts: terminal to the brain, the driver and its capacitor
  wire("power brain driver caps", "M58 150H78V66H300V120M132 66V120M198 66V82"), dot("power brain driver caps", 132, 66), dot("power brain driver caps", 198, 66),
  gnd("caps", 198, 87), five("caps", 346, 74), wire("caps", "M346 74V82"), gnd("caps", 346, 87),
  gnd("power", 72, 178), wire("power", "M58 178H72"),
  wire("power brain", "M58 206H108"),
  five("brain", 166, 120), gnd("brain", 172, 250),
  five("driver", 258, 120), wire("driver", "M240 146H222"), five("driver", 222, 146), gnd("driver", 300, 250),
  wire("brain driver", "M190 178H240"), wire("brain driver", "M190 206H240"),
  ...[146, 166, 186, 206].map((y) => wire("driver motor", `M318 ${y}H352`)),
  wire("brain sensor", "M149 250V316H240"), five("sensor", 262, 290), gnd("sensor", 279, 346),
  cap(198, 82), cap(346, 82),
  block("power", 10, 132, 48, 92, text(53, 154, "12V", "end") + text(53, 182, "GND", "end") + text(53, 210, "DATA", "end") + text(34, 124, "Terminal", "middle", "name")),
  block("brain", 108, 120, 82, 130, text(132, 134, "VB", "middle") + text(166, 134, "5V", "middle") + text(149, 160, "ItsyBitsy", "middle", "name") + text(113, 210, "D0") + text(185, 182, "D12", "end") + text(185, 210, "D11", "end") + text(149, 244, "D5", "middle") + text(172, 244, "G", "middle")),
  block("driver", 240, 120, 78, 130, text(258, 134, "VDD", "middle") + text(300, 134, "VM", "middle") + text(245, 150, "DIR") + text(245, 182, "STEP") + text(245, 210, "RST") + ["2B", "2A", "1A", "1B"].map((s, i) => text(313, 150 + i * 20, s, "end")).join("") + text(272, 232, "A4988", "middle", "name") + text(300, 246, "G", "middle")),
  block("motor", 352, 132, 38, 88, ["BLU", "RED", "BLK", "GRN"].map((s, i) => text(357, 150 + i * 20, s)).join("") + text(371, 124, "Motor", "middle", "name")),
  block("sensor", 240, 290, 78, 56, text(262, 304, "5V", "middle") + text(245, 320, "OUT") + text(279, 338, "Hall sensor", "middle", "name")),
].join("");
