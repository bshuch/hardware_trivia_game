import { useState, useEffect, useCallback, useRef } from "react";

const CATEGORIES = {
  embedded: {
    name: "Embedded Systems",
    icon: "⚡",
    color: "#E8FF47",
    desc: "Microcontrollers, firmware, peripherals"
  },
  pcb: {
    name: "PCB & Board Design",
    icon: "🔲",
    color: "#47FFC2",
    desc: "Layout, stackup, signal integrity"
  },
  lowpower: {
    name: "Low Power Design",
    icon: "🔋",
    color: "#FF6B47",
    desc: "Battery systems, power management"
  },
  hardware: {
    name: "Hardware Architecture",
    icon: "🏗️",
    color: "#A47CFF",
    desc: "System design, interfaces, NPI"
  },
  analog: {
    name: "Analog & Mixed Signal",
    icon: "〰️",
    color: "#FF47A4",
    desc: "ADCs, filters, noise, matching"
  },
  npi: {
    name: "NPI & Manufacturing",
    icon: "🏭",
    color: "#47B8FF",
    desc: "DFM, test, yield, bring-up"
  },
  inductors: {
    name: "Inductors & Magnetics",
    icon: "🧲",
    color: "#FF9F47",
    desc: "Inductance, magnetic fields, Faraday's law"
  },
  mosfets: {
    name: "MOSFETs & Transistors",
    icon: "🔀",
    color: "#47FFE8",
    desc: "FETs, BJTs, CMOS, switching"
  }
};

const QUESTIONS = [
  // EMBEDDED SYSTEMS
  {
    cat: "embedded",
    q: "You're designing an embedded system that needs to wake from deep sleep every 50ms to sample a sensor. Which timer peripheral is most appropriate?",
    opts: [
      "General purpose timer with interrupt",
      "Real-Time Clock (RTC) with alarm",
      "Low-Power Timer (LPTIM) clocked by LSE",
      "SysTick timer"
    ],
    ans: 2,
    explain: "The LPTIM clocked by a low-speed external oscillator (LSE, typically 32.768kHz) remains active in deep sleep modes. A GP timer or SysTick would be clock-gated in deep sleep. An RTC alarm works but has coarser resolution and higher overhead than LPTIM for periodic wakeups at 50ms intervals."
  },
  {
    cat: "embedded",
    q: "What is the primary advantage of using DMA (Direct Memory Access) in an embedded system over CPU-driven data transfers?",
    opts: [
      "DMA transfers are always faster than CPU transfers",
      "DMA frees the CPU to execute other code during data movement",
      "DMA uses less power than any CPU transfer method",
      "DMA eliminates the need for interrupts entirely"
    ],
    ans: 1,
    explain: "DMA's main benefit is CPU offloading — the DMA controller handles bulk data movement (e.g., ADC→memory, UART→buffer) while the CPU executes application code. DMA isn't always faster for small transfers (setup overhead), doesn't eliminate interrupts (you still get transfer-complete IRQs), and power savings depend on context."
  },
  {
    cat: "embedded",
    q: "You're debugging an I2C bus that intermittently fails. The scope shows SDA occasionally stuck low. What's the most likely root cause?",
    opts: [
      "Pull-up resistors are too strong (too low value)",
      "A slave device is clock-stretching indefinitely or has hung mid-transaction",
      "The bus capacitance exceeds the I2C spec maximum",
      "The master clock speed is set too high for standard mode"
    ],
    ans: 1,
    explain: "SDA stuck low is a classic I2C failure mode where a slave holds SDA low (e.g., it thinks it's in the middle of transmitting a '0' bit). This happens when a master resets mid-transaction or a slave firmware bug causes it to hang. The fix is implementing a bus recovery sequence — toggling SCL until SDA releases, then sending a STOP condition."
  },
  {
    cat: "embedded",
    q: "In an ARM Cortex-M processor, what does the NVIC (Nested Vectored Interrupt Controller) mean by 'nested'?",
    opts: [
      "Interrupts can be physically nested on the chip die in layers",
      "Higher-priority interrupts can preempt lower-priority interrupt handlers",
      "Multiple interrupts are queued in a FIFO buffer",
      "Interrupt vectors can reference other interrupt vectors recursively"
    ],
    ans: 1,
    explain: "Nested means preemptive priority — if a higher-priority interrupt fires while a lower-priority ISR is executing, the CPU suspends the current ISR, services the higher-priority one, then returns. This is critical for real-time responsiveness. The NVIC supports configurable priority levels and sub-priorities for fine-grained control."
  },
  {
    cat: "embedded",
    q: "What is the purpose of a watchdog timer in an embedded system?",
    opts: [
      "To precisely measure elapsed time for application logic",
      "To automatically reset the system if software hangs or crashes",
      "To generate periodic interrupts for task scheduling",
      "To monitor the supply voltage and trigger a brownout reset"
    ],
    ans: 1,
    explain: "A watchdog timer counts down and resets the MCU if the software doesn't periodically 'kick' or 'feed' it. This provides a recovery mechanism from firmware lockups, infinite loops, or unanticipated states. It's a fundamental reliability feature in any production embedded system, especially in mobile/battery devices where manual resets aren't practical."
  },
  {
    cat: "embedded",
    q: "You need to interface an MCU (1.8V I/O) with a legacy 5V sensor. What's the safest approach for the input signal?",
    opts: [
      "Use a simple resistor divider to scale 5V down to 1.8V",
      "Connect directly — most MCUs have 5V-tolerant inputs",
      "Use a level shifter IC (e.g., TXB0108 or voltage translator)",
      "Add a series 10kΩ resistor to limit current"
    ],
    ans: 2,
    explain: "A dedicated level shifter is the proper solution. Resistor dividers work for slow DC signals but add impedance, limit bandwidth, and waste current. '5V tolerant' pins aren't universal (1.8V cores rarely are). A series resistor relies on ESD clamp diodes which isn't a design intent — it stresses the protection structures. Bidirectional translators like TXB0108 or unidirectional buffers handle this cleanly."
  },
  // PCB & BOARD DESIGN
  {
    cat: "pcb",
    q: "You're designing a 6-layer PCB stackup for a mobile device. What's the recommended layer assignment for best signal integrity and power delivery?",
    opts: [
      "Sig-Sig-Sig-Sig-Pwr-Gnd",
      "Sig-Gnd-Sig-Pwr-Gnd-Sig",
      "Sig-Gnd-Sig-Sig-Pwr-Sig",
      "Gnd-Sig-Sig-Sig-Sig-Gnd"
    ],
    ans: 1,
    explain: "Sig-Gnd-Sig-Pwr-Gnd-Sig gives every signal layer an adjacent reference plane (ground or power), which is critical for controlled impedance and return current paths. The inner Gnd-Pwr pair also forms a distributed decoupling capacitor. Stackups without adjacent reference planes create impedance discontinuities and EMI problems."
  },
  {
    cat: "pcb",
    q: "What is 'rigid-flex' PCB technology and why is it used in mobile devices?",
    opts: [
      "A PCB that can flex once during assembly to fit a 3D enclosure, replacing cables",
      "A board made of rigid FR-4 with flexible polyimide sections that allow repeated bending",
      "A rigid PCB with flex connectors soldered along the edges",
      "A standard FR-4 board with thinner regions that allow slight bending"
    ],
    ans: 1,
    explain: "Rigid-flex combines rigid FR-4 sections (for components) with flexible polyimide sections (for interconnects) in a single fabricated PCB. In mobile devices, this eliminates connectors and cables between sub-assemblies (e.g., main board to display), saving space, weight, and improving reliability. The flex sections can handle dynamic bending (like in flip phones) or static bending during assembly."
  },
  {
    cat: "pcb",
    q: "When routing a 1GHz differential pair on a PCB, which factor has the MOST impact on signal integrity?",
    opts: [
      "Trace width uniformity",
      "Consistent differential impedance along the entire length",
      "Minimizing total trace length",
      "Keeping traces on the top layer only"
    ],
    ans: 1,
    explain: "Maintaining consistent differential impedance (typically 90Ω or 100Ω) is paramount. Any impedance discontinuity causes reflections that corrupt the signal. This means controlling trace width, spacing, dielectric thickness, and reference plane continuity throughout the route. Length matters for attenuation, but impedance mismatches cause much more damage at 1GHz."
  },
  {
    cat: "pcb",
    q: "Why are via stitching and via fencing used around RF traces on a PCB?",
    opts: [
      "To provide additional power supply paths to nearby components",
      "To create a continuous ground wall that confines electromagnetic fields and reduces crosstalk/radiation",
      "To improve thermal dissipation from high-frequency traces",
      "To increase the mechanical strength of the PCB near sensitive areas"
    ],
    ans: 1,
    explain: "Via stitching/fencing creates a conductive wall in the ground plane, forming a coplanar waveguide-like structure. This contains EM fields near the RF trace, preventing coupling to adjacent signals and reducing radiated emissions. The via spacing should be less than λ/20 at the frequency of interest to prevent slot antenna effects in the ground plane."
  },
  {
    cat: "pcb",
    q: "During board bring-up, the 1.0V core rail for the SoC measures 0.82V. What's your first debug step?",
    opts: [
      "Replace the voltage regulator IC immediately",
      "Check the feedback resistor divider network for correct values and solder joints",
      "Increase the input voltage to the regulator",
      "Add more decoupling capacitors"
    ],
    ans: 1,
    explain: "An output voltage that's off by a consistent amount (not zero, not rail) strongly suggests the resistor divider that sets the output is wrong — either wrong resistor values were loaded, a resistor has a bad solder joint, or there's a paste/stencil issue. Check the BOM, verify component values with a meter, and inspect solder joints under magnification. This is the most common and easily fixable root cause."
  },
  // LOW POWER DESIGN
  {
    cat: "lowpower",
    q: "A mobile device needs to last 18 hours on a 4000mAh battery. The SoC draws 200mA active. How do you estimate the required sleep current budget?",
    opts: [
      "Simply divide: 4000mAh ÷ 18h = 222mA total budget",
      "Estimate duty cycle: calculate active time, then allocate remaining budget to sleep current",
      "Sleep current doesn't matter — it's dominated by the active current",
      "Target the lowest possible sleep current regardless of the budget"
    ],
    ans: 1,
    explain: "Power budgeting requires duty cycle analysis. If the device is active 20% of the time: active power = 200mA × 0.2 = 40mA average. Total budget = 4000/18 = 222mA. Sleep budget = (222 - 40) / 0.8 = ~227mA for all sleep-mode peripherals. In practice, you'd break this down further by use case (idle screen, background tasks, deep sleep) and allocate per-component budgets."
  },
  {
    cat: "lowpower",
    q: "What is the main advantage of a buck converter over an LDO for a battery-powered device stepping 3.7V down to 1.8V?",
    opts: [
      "Lower output noise and ripple",
      "Significantly higher power conversion efficiency (less wasted heat)",
      "Simpler design with fewer external components",
      "Faster transient response to load changes"
    ],
    ans: 1,
    explain: "A buck converter can achieve 80-95% efficiency at this conversion ratio, while an LDO's efficiency is limited to Vout/Vin = 1.8/3.7 = ~49%. For a mobile device drawing 500mA at 1.8V, the LDO would waste (3.7-1.8)×0.5 = 0.95W as heat versus ~0.1W for a buck. LDOs win on noise and simplicity, which is why mobile designs use bucks for main rails and LDOs for noise-sensitive analog rails."
  },
  {
    cat: "lowpower",
    q: "What is 'power gating' and how does it differ from clock gating?",
    opts: [
      "They're the same technique — both disable the clock to unused blocks",
      "Power gating physically cuts supply voltage to blocks; clock gating only stops the clock while maintaining power",
      "Clock gating cuts the supply; power gating slows the clock frequency",
      "Power gating reduces voltage (DVFS); clock gating eliminates switching"
    ],
    ans: 1,
    explain: "Clock gating stops switching activity (dynamic power → 0) but the block still leaks static current. Power gating adds switches (usually header/footer PMOS/NMOS transistors) to disconnect VDD, eliminating both dynamic and static (leakage) power. The tradeoff: power gating requires state retention cells or re-initialization on wake-up, and the isolation/clamping logic adds complexity. Modern SoCs use both techniques hierarchically."
  },
  {
    cat: "lowpower",
    q: "You're choosing a battery chemistry for a slim wearable. Why might you pick a lithium polymer (LiPo) pouch cell over a cylindrical Li-ion cell?",
    opts: [
      "LiPo has higher energy density per unit mass (Wh/kg)",
      "LiPo pouch cells can be made in custom thin/curved form factors with no rigid casing",
      "LiPo cells have a longer cycle life than cylindrical cells",
      "LiPo cells are safer and don't require protection circuits"
    ],
    ans: 1,
    explain: "Pouch cells use a flexible aluminum laminate packaging, allowing custom shapes — critical for wearables where the battery must conform to the industrial design (curved watch backs, thin bands). Cylindrical cells have a fixed form factor. Energy density per mass is similar; cycle life depends on chemistry, not format. All lithium cells need protection circuits (overvoltage, undervoltage, overcurrent)."
  },
  {
    cat: "lowpower",
    q: "What is 'dark silicon' and why is it relevant to mobile SoC design?",
    opts: [
      "Silicon that has manufacturing defects and can't be used",
      "Transistors that must be powered off at any given time because the chip can't dissipate the heat if all are active simultaneously",
      "Die area reserved for future features in a chip family",
      "Silicon used only for passive decoupling capacitors on-die"
    ],
    ans: 1,
    explain: "As process nodes shrink, power density increases to the point where activating all transistors simultaneously would exceed the thermal design power. Mobile SoCs manage this through big.LITTLE architectures, power gating unused IP blocks, and DVFS — only lighting up what's needed. This is why a phone SoC might have a powerful GPU that throttles quickly; the silicon exists but can only be 'lit up' in bursts."
  },
  // HARDWARE ARCHITECTURE
  {
    cat: "hardware",
    q: "In a mobile SoC, what does the term 'fabric' or 'interconnect' refer to?",
    opts: [
      "The physical flex cable connecting the SoC to the display",
      "The on-chip bus/network that routes data between CPU cores, GPU, memory controller, and peripherals",
      "The PCB copper layers connecting the SoC BGA to external memory",
      "The software driver framework that manages hardware communication"
    ],
    ans: 1,
    explain: "The interconnect fabric (e.g., ARM NIC, AMBA AXI bus) is the on-chip communication backbone. It arbitrates transactions between masters (CPU, GPU, DMA) and slaves (memory, peripherals). Modern fabrics support quality-of-service (QoS) priorities, multiple outstanding transactions, and non-blocking crossbar switching — all critical for mobile performance/efficiency tradeoffs."
  },
  {
    cat: "hardware",
    q: "Why do modern mobile devices use LPDDR memory instead of standard DDR?",
    opts: [
      "LPDDR has higher peak bandwidth than DDR",
      "LPDDR uses lower voltage and adds power-saving states optimized for mobile thermal/power budgets",
      "LPDDR is less expensive than DDR",
      "LPDDR supports ECC while DDR does not"
    ],
    ans: 1,
    explain: "LPDDR (Low Power DDR) operates at lower voltages (1.1V for LPDDR5 vs 1.1V for DDR5, but earlier generations had bigger gaps), and critically adds partial-array self-refresh, deep sleep states, and temperature-compensated refresh. These power states can reduce memory power by 10-50x during idle, which is essential when memory can dominate idle system power."
  },
  {
    cat: "hardware",
    q: "What is the purpose of a PMIC (Power Management IC) in a mobile device?",
    opts: [
      "It's the main application processor that manages system performance",
      "It integrates multiple voltage regulators, sequencing, and housekeeping functions for all system power rails",
      "It monitors battery health and communicates with the charger only",
      "It's a backup processor that runs when the main CPU sleeps"
    ],
    ans: 1,
    explain: "A PMIC is the power hub — it generates all the different voltage rails the system needs (1.0V core, 1.8V I/O, 3.3V sensors, etc.) from the battery input, manages power-up/down sequencing (rails must come up in the right order), handles reset generation, and often integrates battery charging, RTC, and GPIO. In mobile devices, the PMIC is one of the most critical components for efficiency and reliability."
  },
  {
    cat: "hardware",
    q: "You're defining the hardware architecture for a new mobile device. What's the first deliverable you'd produce?",
    opts: [
      "Detailed PCB layout files",
      "A block diagram showing major ICs, interfaces, power domains, and data flows",
      "Complete BOM with all passive components",
      "FPGA prototype code"
    ],
    ans: 1,
    explain: "The system block diagram is the foundational architecture document. It defines major components (SoC, PMIC, memory, sensors, connectivity), how they interconnect (interfaces: SPI, I2C, MIPI, USB), power domains, and data flow. Everything else — schematics, PCB, BOM — flows from this. It's also the key communication tool for cross-functional alignment (software, mechanical, ID)."
  },
  // ANALOG & MIXED SIGNAL
  {
    cat: "analog",
    q: "An ADC has 12-bit resolution and a 3.3V reference. What's the least significant bit (LSB) voltage, and why does it matter?",
    opts: [
      "LSB = 3.3V / 12 = 275mV; it sets the maximum input voltage",
      "LSB = 3.3V / 4096 ≈ 0.806mV; it defines the smallest voltage change the ADC can resolve",
      "LSB = 3.3V / 1024 ≈ 3.22mV; it's the noise floor of the converter",
      "LSB = 3.3V × 12 / 2 = 19.8V; it's the full-scale dynamic range"
    ],
    ans: 1,
    explain: "LSB = Vref / 2^N = 3.3V / 4096 ≈ 0.806mV. This is the quantization step — any signal change smaller than ~0.8mV can't be distinguished. For practical system design, your analog front-end noise must be well below 1 LSB to actually use all 12 bits. If your signal chain has 5mV of noise, you're really only getting ~9 effective bits (ENOB)."
  },
  {
    cat: "analog",
    q: "What is a 'decoupling capacitor' and where should it be placed?",
    opts: [
      "A large electrolytic cap at the board power entry for bulk energy storage",
      "A small ceramic cap placed as close as possible to an IC's power pin to provide local charge and filter high-frequency noise",
      "A cap connected between signal traces to block DC and pass AC coupling",
      "A cap in the feedback loop of a voltage regulator for stability"
    ],
    ans: 1,
    explain: "Decoupling caps (typically 100nF ceramic, often with 1µF and 10µF in parallel) sit within millimeters of IC power pins. They supply instantaneous current during fast switching events (the PCB trace inductance prevents the regulator from responding fast enough) and filter high-frequency power supply noise. Placement is critical — every millimeter of trace adds inductance that defeats the purpose."
  },
  {
    cat: "analog",
    q: "You're seeing 60Hz (or 50Hz) noise on an analog sensor signal. What's the most likely source and mitigation?",
    opts: [
      "Clock feedthrough from the SoC — add a shield can",
      "Mains power coupling — improve shielding, grounding, and use a notch filter or oversampling with digital filtering",
      "Thermal noise from the sensor — use a lower temperature environment",
      "Quantization noise from the ADC — increase ADC resolution"
    ],
    ans: 1,
    explain: "50/60Hz noise is the hallmark of AC mains coupling — either through capacitive coupling to long sensor leads, ground loops, or inadequate power supply rejection. Mitigations: better shielding/grounding, shorter analog traces, differential signaling, and digital filtering. A common trick is to set the ADC integration time to exactly 1/60s (16.67ms), which perfectly rejects 60Hz and its harmonics."
  },
  {
    cat: "analog",
    q: "What does CMRR (Common-Mode Rejection Ratio) measure in a differential amplifier, and why does it matter for sensor interfaces?",
    opts: [
      "The ratio of gain to bandwidth — higher CMRR means faster amplifier response",
      "The ability to reject signals present equally on both inputs while amplifying the difference between them",
      "The maximum voltage difference the amplifier can handle before clipping",
      "The temperature stability of the amplifier's offset voltage"
    ],
    ans: 1,
    explain: "CMRR measures how well a differential amplifier rejects noise that appears on both inputs simultaneously (common-mode signals) — like ground bounce, EMI pickup, or power supply noise. A CMRR of 80dB means common-mode noise is attenuated by 10,000× relative to the differential signal. For sensor interfaces in noisy mobile environments, high CMRR is essential."
  },
  // NPI & MANUFACTURING
  {
    cat: "npi",
    q: "What does 'DFM' mean in the context of PCB design, and when should you start considering it?",
    opts: [
      "Design For Marketing — ensuring the product looks appealing; considered at product launch",
      "Design For Manufacturability — applying fab/assembly constraints during schematic and layout to ensure reliable, cost-effective production",
      "Design For Measurement — adding test points; considered during board bring-up",
      "Digital Frequency Modulation — a signal encoding technique for high-speed interfaces"
    ],
    ans: 1,
    explain: "DFM means designing with manufacturing constraints in mind from the start: minimum trace/space, via sizes, component placement for pick-and-place machines, fiducial markers, panelization, solder paste stencil rules, and reflow profile compatibility. Ignoring DFM leads to low yields, manufacturing defects, and costly redesigns. Start at schematic review — component selection affects assembly."
  },
  {
    cat: "npi",
    q: "During board bring-up, what's the correct order of operations?",
    opts: [
      "Power on everything → program firmware → test all features → ship",
      "Visual inspection → check for shorts → power rails sequentially → clock verification → boot processor → peripheral bring-up",
      "Boot firmware first → debug hardware issues as they appear in software",
      "Run full production test → identify failures → debug individually"
    ],
    ans: 1,
    explain: "Methodical bring-up prevents blowing components and makes debugging tractable. Start with visual inspection (solder bridges, missing parts, wrong orientation). Check for shorts on power rails BEFORE applying power. Then bring up power rails one by one, verifying voltage and current draw. Verify clocks and resets. Only then attempt processor boot. Peripheral testing comes last. Document everything — bring-up notes become the production test spec."
  },
  {
    cat: "npi",
    q: "What is a 'golden sample' in the NPI process?",
    opts: [
      "A prototype board plated with gold for improved conductivity",
      "A fully verified and characterized unit used as a reference standard for production testing",
      "The first board off the production line that passes all tests",
      "A board used exclusively for regulatory certification testing"
    ],
    ans: 1,
    explain: "A golden sample is a known-good unit that has been exhaustively tested and characterized. It serves as the reference for calibrating production test equipment, validating test fixtures, and troubleshooting production failures. If a test station rejects a golden sample, the problem is in the test setup, not the product. Every production line should have multiple golden samples."
  },
  {
    cat: "npi",
    q: "What's the difference between EVT, DVT, and PVT in hardware product development?",
    opts: [
      "They're three phases of software testing: Emulation, Debugging, and Production Validation",
      "Engineering Validation → Design Validation → Production Validation: progressively maturing builds toward mass production",
      "They refer to voltage levels: Extra-low, Design-nominal, and Peak voltage testing",
      "Environmental, Durability, and Performance Verification Tests run on the final product"
    ],
    ans: 1,
    explain: "EVT (Engineering Validation Test): First functional prototypes — does the design work? Focus on core functionality. DVT (Design Validation Test): Refined design — does it meet specs? Reliability, compliance, and stress testing. PVT (Production Validation Test): Pre-production build on the actual manufacturing line — can we build it at scale with acceptable yield? Each phase has entry/exit criteria, and hardware changes get progressively harder and more expensive."
  },
  {
    cat: "npi",
    q: "Why is 'boundary scan' (JTAG) testing valuable during board bring-up and production?",
    opts: [
      "It tests the mechanical boundaries of the PCB for flex and vibration resistance",
      "It allows testing solder connections and digital logic on ICs through a serial scan chain without physical probe access",
      "It scans the board visually using an automated optical inspection camera",
      "It measures the impedance boundaries of transmission lines on the PCB"
    ],
    ans: 1,
    explain: "JTAG boundary scan lets you shift test patterns through the boundary scan cells of compliant ICs, testing interconnections between chips without physical access to BGA pads (which can't be probed). It catches solder opens, shorts, and stuck-at faults. In production, it's a fast, reliable test for assembly defects. During bring-up, it's invaluable for verifying basic connectivity before firmware is available."
  },
  // INDUCTORS & MAGNETICS
  {
    cat: "inductors",
    q: "What fundamental property does an inductor exploit, and what does it oppose?",
    opts: [
      "Capacitance — it opposes changes in voltage across it",
      "Electromagnetic induction — it opposes changes in current through it",
      "Resistance — it opposes the flow of steady-state current",
      "Piezoelectricity — it opposes mechanical deformation"
    ],
    ans: 1,
    explain: "An inductor stores energy in a magnetic field created by current flowing through its coil. By Lenz's law, any change in current induces an EMF that opposes that change. This is why inductors 'resist' changes in current — they don't oppose steady DC current (only the wire resistance does), but they strongly oppose rapid current changes. The relationship is V = L × di/dt."
  },
  {
    cat: "inductors",
    q: "The voltage across an inductor is described by V = L(di/dt). If a 10µH inductor has its current change from 0A to 2A in 1µs, what voltage is induced?",
    opts: [
      "2V",
      "20V",
      "10V",
      "0.2V"
    ],
    ans: 1,
    explain: "V = L × di/dt = 10µH × (2A / 1µs) = 10×10⁻⁶ × 2×10⁶ = 20V. This illustrates a critical practical point: even small inductors can generate large voltage spikes when current changes rapidly. This is exactly why flyback diodes are needed across inductive loads — when a switch opens and tries to change inductor current instantly (dt→0), the voltage spike can be enormous and destroy semiconductors."
  },
  {
    cat: "inductors",
    q: "How does the energy stored in an inductor relate to its current?",
    opts: [
      "E = ½LI — energy is proportional to current",
      "E = ½LI² — energy is proportional to current squared",
      "E = LI² — energy equals inductance times current squared",
      "E = ½L/I — energy is inversely proportional to current"
    ],
    ans: 1,
    explain: "The energy stored in an inductor's magnetic field is E = ½LI². The squared relationship means doubling the current quadruples the stored energy. This is analogous to E = ½CV² for capacitors (where energy depends on voltage squared). In a buck converter, this stored energy is what gets transferred to the load during each switching cycle."
  },
  {
    cat: "inductors",
    q: "What three physical factors most affect the inductance of a solenoid (coil)?",
    opts: [
      "Wire gauge, insulation type, and temperature",
      "Number of turns squared, core permeability, and cross-sectional area divided by length",
      "Supply voltage, frequency, and resistance",
      "Core color, wire material, and ambient humidity"
    ],
    ans: 1,
    explain: "L = µN²A/l, where µ is core permeability, N is number of turns, A is cross-sectional area, and l is the coil length. Note that inductance scales with N² — doubling the turns quadruples inductance. A ferromagnetic core (high µ) dramatically increases inductance compared to an air core. This formula is fundamental for designing inductors and transformers."
  },
  {
    cat: "inductors",
    q: "In a buck converter, what role does the inductor play?",
    opts: [
      "It filters output voltage ripple like a capacitor",
      "It stores energy during the switch-on phase and delivers it to the load during switch-off, smoothing current",
      "It provides galvanic isolation between input and output",
      "It generates the PWM switching signal for the controller"
    ],
    ans: 1,
    explain: "During switch-on, the input voltage is applied across the inductor, and current ramps up (storing energy in the magnetic field). During switch-off, the inductor's stored energy keeps current flowing to the load through the freewheeling diode. This energy storage/release cycle converts pulsed input power into smooth DC output current. The inductor value determines ripple current magnitude — larger L means less ripple."
  },
  {
    cat: "inductors",
    q: "What is mutual inductance, and where is it most commonly exploited?",
    opts: [
      "The inductance of two capacitors sharing a dielectric — used in LC filters",
      "The property where changing current in one coil induces voltage in a nearby coil — the basis for transformers",
      "The shared resistance between two parallel inductors — used for current sensing",
      "The mutual cancellation of inductance in a bifilar winding — used in noninductive resistors"
    ],
    ans: 1,
    explain: "Mutual inductance (M) describes the coupling between two inductors through their shared magnetic flux. When current changes in coil 1, it induces a voltage in coil 2 proportional to M × di₁/dt. Transformers exploit this by tightly coupling two coils on a shared core, enabling voltage transformation and galvanic isolation. The coupling coefficient k (0 to 1) describes how much flux is shared."
  },
  {
    cat: "inductors",
    q: "Why do ferrite beads appear on cables and PCBs, and how do they work?",
    opts: [
      "They store energy to boost signal strength on long cables",
      "They act as frequency-dependent resistors — high impedance at RF frequencies, absorbing EMI as heat",
      "They provide ESD protection by clamping voltage spikes",
      "They reduce DC resistance in power lines to improve efficiency"
    ],
    ans: 1,
    explain: "A ferrite bead is essentially an inductor optimized for loss rather than energy storage. At low frequencies (DC, audio), it has very low impedance and passes signals freely. At RF frequencies (MHz range), the ferrite material's losses become dominant, converting unwanted high-frequency noise into heat. Unlike an LC filter that reflects noise back, a ferrite bead absorbs it. The impedance vs. frequency curve is the key spec."
  },
  {
    cat: "inductors",
    q: "What is Lenz's Law and why is it important in inductor design?",
    opts: [
      "It states that an inductor's resistance is proportional to its length",
      "It states that the induced EMF always opposes the change in flux that caused it — ensuring energy conservation",
      "It states that magnetic field strength is proportional to distance squared",
      "It states that inductors in parallel add like resistors in series"
    ],
    ans: 1,
    explain: "Lenz's Law says the direction of induced current (and thus induced EMF) is such that it opposes the change in magnetic flux that produced it. This is the negative sign in Faraday's law: V = -N(dΦ/dt). It's what makes an inductor resist current changes — if you try to increase current, the induced EMF pushes back. If violated, you'd have a perpetual motion machine, so it's fundamentally about energy conservation."
  },
  // MOSFETS & TRANSISTORS
  {
    cat: "mosfets",
    q: "What fundamentally distinguishes a MOSFET from a BJT in terms of how it's controlled?",
    opts: [
      "A MOSFET is controlled by input current; a BJT is controlled by input voltage",
      "A MOSFET is a voltage-controlled device (gate voltage); a BJT is a current-controlled device (base current)",
      "A MOSFET uses magnetic fields; a BJT uses electric fields",
      "There is no fundamental difference — they are interchangeable"
    ],
    ans: 1,
    explain: "A MOSFET's gate is insulated by a thin oxide layer, so essentially zero DC current flows into the gate — the electric field from the gate voltage controls channel conductivity. A BJT requires base current to flow to control collector current (β = Ic/Ib). This gives MOSFETs nearly infinite input impedance, making them ideal for low-power switching and CMOS logic. BJTs can have higher transconductance for analog applications."
  },
  {
    cat: "mosfets",
    q: "In an N-channel enhancement-mode MOSFET, what condition must be met for the device to conduct?",
    opts: [
      "VGS must be negative (below ground)",
      "VGS must exceed the threshold voltage Vth (VGS > Vth)",
      "VDS must exceed VGS at all times",
      "The body terminal must be connected to a positive supply"
    ],
    ans: 1,
    explain: "An enhancement-mode NMOS is 'normally off.' Applying a positive VGS above the threshold voltage Vth creates an inversion layer (channel) of electrons in the p-type body between source and drain, allowing current to flow. Below Vth, no channel exists and the device is in cutoff. This normally-off behavior is why enhancement-mode MOSFETs dominate digital CMOS — they consume no static power when the gate is low."
  },
  {
    cat: "mosfets",
    q: "What are the three regions of operation for a MOSFET, and which is used for analog amplification?",
    opts: [
      "Cutoff, linear (triode), and saturation — saturation is used for amplification",
      "Cutoff, saturation, and breakdown — breakdown is used for amplification",
      "Forward active, reverse active, and saturation — forward active for amplification",
      "Enhancement, depletion, and inversion — inversion for amplification"
    ],
    ans: 0,
    explain: "In cutoff (VGS < Vth), no current flows — the switch is off. In the linear/triode region (VGS > Vth, VDS small), the MOSFET acts like a voltage-controlled resistor — used for switching. In saturation (VGS > Vth, VDS > VGS - Vth), drain current is relatively independent of VDS and depends mainly on VGS — this is the amplification region, where small gate voltage changes produce proportional current changes."
  },
  {
    cat: "mosfets",
    q: "Why are N-channel MOSFETs generally preferred over P-channel in power switching applications?",
    opts: [
      "N-channel MOSFETs are cheaper to manufacture",
      "Electron mobility is ~2-3× higher than hole mobility, giving NMOS lower on-resistance for the same die size",
      "P-channel MOSFETs can't handle voltages above 12V",
      "N-channel MOSFETs don't require gate drivers"
    ],
    ans: 1,
    explain: "Electrons (majority carriers in NMOS) have roughly 2-3× higher mobility than holes (majority carriers in PMOS) in silicon. This means for the same die area, an NMOS will have significantly lower Rds(on) — less conduction loss, less heat. To get equivalent performance from a PMOS, you'd need a ~2-3× larger die, which costs more and has higher gate capacitance. This is why high-side switches often use NMOS with charge pumps."
  },
  {
    cat: "mosfets",
    q: "What is CMOS technology and why does it dominate digital logic?",
    opts: [
      "It uses only NMOS transistors in complementary configurations for speed",
      "It pairs complementary NMOS and PMOS transistors so that in steady state, one is always off — minimizing static power dissipation",
      "It's a special BJT manufacturing process optimized for low voltage",
      "It uses MOSFETS with extra-thick gate oxide for high voltage tolerance"
    ],
    ans: 1,
    explain: "CMOS (Complementary MOS) pairs an NMOS pull-down network with a PMOS pull-up network. For any static input state, one network is on and the other is off, creating a low-impedance path to either VDD or GND with no DC path between them. This means essentially zero static power consumption — power is only consumed during switching (dynamic power = CV²f). This made CMOS the foundation of all modern digital ICs."
  },
  {
    cat: "mosfets",
    q: "What is Rds(on) and why is it critical in power MOSFET selection?",
    opts: [
      "The resistance between drain and source when the MOSFET is off — determines leakage current",
      "The resistance between drain and source when fully on — determines conduction losses (P = I²×Rds(on))",
      "The resistance of the gate oxide — determines switching speed",
      "The thermal resistance from junction to case — determines heat dissipation"
    ],
    ans: 1,
    explain: "Rds(on) is the drain-to-source resistance when the MOSFET is fully enhanced (on). Conduction power loss is P = I²×Rds(on), so lower Rds(on) means less wasted power and heat. For a MOSFET switching 10A, reducing Rds(on) from 50mΩ to 10mΩ cuts losses from 5W to 1W. Rds(on) increases with temperature (positive temp coefficient), which actually helps with parallel operation — a hotter MOSFET conducts less, sharing current naturally."
  },
  {
    cat: "mosfets",
    q: "What is 'latch-up' in CMOS circuits and how is it prevented?",
    opts: [
      "A logic state where a flip-flop gets stuck — prevented by adding reset pins",
      "A parasitic thyristor (SCR) structure formed by PNPN layers that creates a low-impedance path from VDD to GND, potentially destroying the chip",
      "When the gate oxide breaks down from overvoltage — prevented by ESD diodes",
      "A race condition in clock distribution — prevented by balanced clock trees"
    ],
    ans: 1,
    explain: "In CMOS, the N-well and P-substrate form parasitic PNP and NPN BJTs. If triggered (by voltage spikes, ESD, or exceeding input voltage rails), these BJTs can form a positive feedback SCR latch, shorting VDD to GND with very high current. Prevention includes: guard rings around wells, substrate/well contacts close to transistors, proper I/O clamping, and following latch-up design rules. It can destroy the chip in milliseconds."
  },
  {
    cat: "mosfets",
    q: "What is the 'body effect' (back-gate effect) in a MOSFET?",
    opts: [
      "The change in drain current due to temperature changes in the silicon body",
      "The increase in threshold voltage when the source-to-body voltage (VSB) is non-zero",
      "The effect of the package body on RF performance of the transistor",
      "The reduction in gain caused by body resistance in the base region"
    ],
    ans: 1,
    explain: "When VSB ≠ 0 (source is not at the same potential as the body/substrate), the depletion region under the gate widens, requiring more gate voltage to create the inversion layer. This effectively increases Vth. The body effect is significant in series-stacked MOSFETs (like in NAND gates or cascode circuits) where the inner transistors have VSB > 0. It's modeled by the body effect coefficient γ (gamma)."
  },
  {
    cat: "mosfets",
    q: "Why are MOSFETs more susceptible to ESD damage than BJTs?",
    opts: [
      "MOSFETs operate at higher voltages than BJTs",
      "The ultra-thin gate oxide (a few nanometers) can be permanently ruptured by small static charges",
      "MOSFETs have larger die areas that collect more charge",
      "BJTs have built-in ESD protection from their base-emitter junction"
    ],
    ans: 1,
    explain: "The gate oxide in modern MOSFETs is only a few nanometers thick and can break down at voltages as low as 5-10V. A static discharge from a human body can be several thousand volts. Once the oxide ruptures, it creates a permanent conductive path, destroying the device. This is why MOSFETs require ESD handling precautions: anti-static bags, wrist straps, grounded workstations. Modern ICs include on-chip ESD protection structures."
  },
  // ADDITIONAL EMBEDDED QUESTIONS (from web research)
  {
    cat: "embedded",
    q: "What is the 'volatile' keyword in embedded C, and when must you use it?",
    opts: [
      "It marks a variable as temporary — the compiler deletes it after the function returns",
      "It tells the compiler the variable can change unexpectedly (hardware register, ISR-shared), preventing optimization of reads/writes",
      "It makes the variable thread-safe by adding a mutex",
      "It stores the variable in non-volatile flash memory instead of RAM"
    ],
    ans: 1,
    explain: "The volatile qualifier prevents the compiler from optimizing away reads/writes to a variable. Without it, the compiler might cache a hardware register value in a CPU register and never re-read it, missing changes from hardware or ISRs. Classic use cases: memory-mapped hardware registers, variables shared between ISRs and main code, and variables modified by DMA. Forgetting 'volatile' causes subtle, hard-to-debug timing bugs."
  },
  {
    cat: "embedded",
    q: "Compare SPI, I2C, and UART: which has the highest throughput and why?",
    opts: [
      "UART — it has the least protocol overhead",
      "I2C — its multi-master capability allows parallel transfers",
      "SPI — it's synchronous, full-duplex, and the clock can run at tens of MHz with minimal overhead",
      "They all have the same throughput — speed depends only on wire length"
    ],
    ans: 2,
    explain: "SPI wins on throughput: it's synchronous (no start/stop bit overhead), full-duplex (simultaneous TX/RX via MOSI/MISO), and clocks can reach 50-100MHz+. I2C tops out around 3.4MHz (high-speed mode) and is half-duplex with addressing overhead. UART is asynchronous with start/stop bits and typically maxes out at ~1Mbps. The tradeoff: SPI needs more pins (CLK, MOSI, MISO, plus one CS per slave) vs. I2C's two wires for up to 127 devices."
  },
  {
    cat: "embedded",
    q: "What is a Real-Time Operating System (RTOS) and when should you use one over bare-metal firmware?",
    opts: [
      "An RTOS runs code faster than bare-metal — use it always for performance",
      "An RTOS provides deterministic task scheduling and prioritization — use it when you have multiple concurrent tasks with timing requirements",
      "An RTOS is required by law for any safety-critical embedded system",
      "An RTOS eliminates the need for interrupts entirely"
    ],
    ans: 1,
    explain: "An RTOS provides task scheduling, preemption, inter-task communication (queues, semaphores), and timing services. It shines when you have multiple concurrent responsibilities with different priorities (e.g., sensor sampling at 1kHz, display updates at 30Hz, communication handling). Bare-metal (super-loop + interrupts) is simpler, lower overhead, and fine for single-purpose or simple systems. RTOS adds ~2-10KB RAM overhead."
  },
  {
    cat: "hardware",
    q: "What is the difference between synchronous and asynchronous communication, and give an example of each?",
    opts: [
      "Synchronous uses shared memory; asynchronous uses message passing — examples are RAM and UART respectively",
      "Synchronous transmits data with a shared clock signal; asynchronous relies on agreed-upon timing without a shared clock — examples are SPI and UART respectively",
      "Synchronous is wired; asynchronous is wireless — examples are Ethernet and Bluetooth",
      "Synchronous is digital; asynchronous is analog — examples are I2C and sensor signals"
    ],
    ans: 1,
    explain: "In synchronous protocols (SPI, I2C), a dedicated clock line keeps transmitter and receiver in lockstep — data is valid on clock edges. In asynchronous protocols (UART), there's no shared clock — both sides agree on a baud rate, and start/stop bits frame each byte for synchronization. Synchronous is generally faster and more reliable but needs an extra wire. Asynchronous is simpler for point-to-point links over longer distances."
  },
  {
    cat: "analog",
    q: "What is the purpose of an anti-aliasing filter before an ADC, and what type is typically used?",
    opts: [
      "It amplifies the signal to use the full ADC range — typically an op-amp gain stage",
      "It removes frequencies above the Nyquist frequency (half the sampling rate) to prevent aliasing artifacts — typically a low-pass filter",
      "It converts the analog signal to digital before the ADC for preprocessing — typically a comparator",
      "It adds dithering noise to improve ADC resolution — typically a noise generator"
    ],
    ans: 1,
    explain: "The Nyquist-Shannon theorem says you must sample at >2× the highest frequency present. If higher frequencies exist, they 'fold back' (alias) into the signal band and are indistinguishable from real signals — a permanent corruption. An analog low-pass filter before the ADC removes these frequencies. For a 48kHz sample rate, you'd filter above 24kHz. Active Butterworth or Bessel filters are common choices, balancing rolloff steepness with phase linearity."
  },
  {
    cat: "lowpower",
    q: "What is DVFS (Dynamic Voltage and Frequency Scaling) and how does it save power in mobile processors?",
    opts: [
      "It reduces display brightness based on ambient light — saving backlight power",
      "It dynamically adjusts CPU voltage and clock frequency based on workload — exploiting the cubic relationship between power and frequency",
      "It switches between dedicated hardware accelerators based on the task type",
      "It compresses data in memory to reduce the number of RAM accesses"
    ],
    ans: 1,
    explain: "Dynamic power in CMOS is P = αCV²f. DVFS reduces both V and f together (lower frequency allows lower voltage). Since power scales with V², reducing voltage from 1.0V to 0.7V cuts dynamic power by ~50% even before the frequency reduction. Modern mobile SoCs have dozens of DVFS operating points (OPPs), constantly adjusting to match the workload — full speed for a game, minimum for idle. It's the primary runtime power optimization."
  },
  {
    cat: "pcb",
    q: "What is controlled impedance and why does it matter for high-speed digital signals?",
    opts: [
      "It means using constant-value resistors on all signal lines to limit current",
      "It means designing PCB traces with a specific characteristic impedance to match source/load and prevent signal reflections",
      "It refers to the impedance of the power supply measured at the PCB connector",
      "It means controlling the trace resistance to minimize voltage drop"
    ],
    ans: 1,
    explain: "At high frequencies, PCB traces behave as transmission lines. If the trace impedance doesn't match the source and load impedance, signals reflect at boundaries, causing ringing, overshoot, and timing errors. Controlled impedance (typically 50Ω single-ended, 90-100Ω differential) is achieved by controlling trace width, dielectric thickness, and copper weight. The PCB fab house verifies impedance with TDR testing on coupons."
  },
  // BUCK CONVERTER COMPONENT SELECTION
  {
    cat: "lowpower",
    q: "When selecting an inductor for a buck converter, which parameter determines if the core will magnetically saturate and lose inductance?",
    opts: [
      "DC resistance (DCR)",
      "Saturation current (Isat) rating",
      "Self-resonant frequency (SRF)",
      "Quality factor (Q)"
    ],
    ans: 1,
    explain: "When inductor current exceeds Isat, the ferrite core's magnetic domains fully align and permeability drops sharply — inductance collapses, ripple current spikes, and the converter can lose regulation or even damage components. You must ensure your peak inductor current (DC load + half ripple) stays below Isat with margin. DCR causes conduction loss but not saturation. SRF matters for high-frequency behavior."
  },
  {
    cat: "lowpower",
    q: "What happens to a ceramic capacitor's actual capacitance as the applied DC voltage approaches its rated voltage?",
    opts: [
      "Capacitance stays constant — it's rated for that voltage",
      "Capacitance increases due to dielectric compression",
      "Capacitance drops significantly (DC bias derating) — a 10µF cap at rated voltage may only be 3-4µF",
      "The capacitor becomes purely resistive"
    ],
    ans: 2,
    explain: "Class II ceramic capacitors (X5R, X7R) exhibit severe DC bias derating — their capacitance decreases as DC voltage increases. A 10µF 6.3V X5R cap might only provide 5-6µF at 3.3V, and even less near 6.3V. This is a critical and commonly overlooked design trap. Always check the manufacturer's DC bias curves. You may need to use a higher voltage rating cap or parallel multiple caps to get the required effective capacitance."
  },
  {
    cat: "lowpower",
    q: "What is ESR in a capacitor, and why does it matter in a buck converter's output capacitor?",
    opts: [
      "Equivalent Series Resistance — it limits the maximum frequency the capacitor can filter",
      "Equivalent Series Resistance — it causes resistive power loss and contributes directly to output voltage ripple",
      "Electrostatic Screening Ratio — it measures how well the cap shields against EMI",
      "Effective Switching Rate — it determines how fast the cap can charge and discharge"
    ],
    ans: 1,
    explain: "ESR is the parasitic resistance in series with the ideal capacitance. In a buck converter, output voltage ripple has two components: the capacitive ripple (from charge/discharge) and the ESR ripple (ΔV = ESR × ΔI). For high-current converters, ESR often dominates the ripple. Ceramic caps have very low ESR (1-10mΩ), while electrolytics have high ESR (50-500mΩ). This is why ceramics are preferred for switching regulator output filtering, often with a bulk electrolytic for energy storage."
  },
  {
    cat: "mosfets",
    q: "When selecting a MOSFET for a buck converter's high-side switch, which parameters most directly determine total power loss?",
    opts: [
      "Package size and thermal pad area",
      "Rds(on) for conduction loss and gate charge (Qg) for switching loss",
      "Maximum Vds and body diode recovery time",
      "Threshold voltage (Vth) and transconductance (gm)"
    ],
    ans: 1,
    explain: "Total MOSFET loss = conduction loss + switching loss. Conduction loss = I²×Rds(on)×D (duty cycle). Switching loss ∝ Qg×Vg×fsw (gate charge × gate voltage × switching frequency). There's a fundamental tradeoff: lower Rds(on) requires a larger die which has higher Qg. At low frequencies, minimize Rds(on). At high frequencies (>1MHz), minimize Qg. The FOM (Figure of Merit) = Rds(on) × Qg helps compare devices — lower is better."
  },
  // DIODES
  {
    cat: "analog",
    q: "What is an 'ideal diode' circuit, and why would you use one instead of a regular diode?",
    opts: [
      "A theoretical diode with zero forward voltage and infinite reverse breakdown — used only in simulation",
      "A MOSFET-based circuit that mimics a diode but with near-zero voltage drop, reducing power loss",
      "A Zener diode operated at its breakdown voltage for voltage regulation",
      "A Schottky diode, which has the lowest possible forward voltage of any physical diode"
    ],
    ans: 1,
    explain: "An ideal diode circuit uses a MOSFET (usually PMOS) controlled by a comparator to act as a switch that conducts in one direction with only the Rds(on) voltage drop (millivolts) instead of a diode's 0.3-0.7V drop. This dramatically reduces power loss in applications like battery OR-ing, reverse polarity protection, and synchronous rectification in power converters. The comparator detects current direction and turns the MOSFET on/off accordingly."
  },
  // RC FILTERS & REACTANCE
  {
    cat: "analog",
    q: "For a capacitor, the impedance is Xc = 1/(2πfC). What does this tell you about how capacitors behave at different frequencies?",
    opts: [
      "Capacitors have higher impedance at high frequencies — they block high-frequency signals",
      "Capacitor impedance is constant across all frequencies",
      "Capacitors have lower impedance at high frequencies — they pass high-frequency signals and block DC",
      "Capacitor impedance depends only on voltage, not frequency"
    ],
    ans: 2,
    explain: "As frequency increases, Xc = 1/(2πfC) decreases. At DC (f=0), impedance is infinite — a capacitor blocks DC. At very high frequencies, impedance approaches zero — it's essentially a short circuit for AC. This is why capacitors are used as bypass/decoupling caps (shorting high-frequency noise to ground), in high-pass filters (passing AC, blocking DC), and as DC blocking caps in amplifier coupling."
  },
  {
    cat: "analog",
    q: "For an inductor, the impedance is XL = 2πfL. What does this tell you about inductor behavior?",
    opts: [
      "Inductors block DC and pass high frequencies",
      "Inductors pass DC freely but increasingly oppose higher-frequency signals",
      "Inductor impedance is constant across frequency — only resistance matters",
      "Inductors have zero impedance at all frequencies below resonance"
    ],
    ans: 1,
    explain: "As frequency increases, XL = 2πfL increases. At DC (f=0), impedance is zero — an inductor is just a wire (ignoring DCR). At high frequencies, impedance becomes very large — it blocks AC signals. This is opposite to a capacitor. Inductors are used as RF chokes (blocking high-frequency noise while passing DC), in low-pass LC filters, and as energy storage in switching converters where the switching frequency is high enough to maintain current through the inductor."
  },
  {
    cat: "analog",
    q: "What is the cutoff frequency of a simple RC low-pass filter?",
    opts: [
      "fc = RC / 2π",
      "fc = 1 / (2πRC)",
      "fc = 2πRC",
      "fc = R / (2πC)"
    ],
    ans: 1,
    explain: "The -3dB cutoff frequency is fc = 1/(2πRC). Below this frequency, signals pass through with little attenuation. Above it, signals are attenuated at -20dB/decade (first-order rolloff). At fc, the capacitor's reactance Xc equals the resistance R. This is one of the most fundamental circuits in electronics — used for noise filtering, anti-aliasing, power supply decoupling, and signal conditioning. Choosing R and C values is a tradeoff between filtering effectiveness and signal bandwidth."
  },
  // TRANSMISSION LINES
  {
    cat: "pcb",
    q: "What is signal ringing on a PCB, and what causes it?",
    opts: [
      "Oscillation caused by the crystal oscillator coupling to nearby traces",
      "Voltage overshoots and oscillations caused by impedance mismatches that reflect signal energy back and forth along the trace",
      "Noise caused by ground plane resonance at the PCB's natural frequency",
      "Crosstalk between adjacent parallel traces carrying different clock signals"
    ],
    ans: 1,
    explain: "When a fast signal edge hits an impedance discontinuity (unterminated end, connector, via, trace width change), part of the energy reflects back. The reflected wave bounces between mismatches, creating a damped oscillation (ringing) on the signal. Ringing causes false triggering, timing violations, and EMI. It becomes significant when the trace length exceeds ~1/6 of the signal's electrical wavelength. The fix is impedance matching — controlled impedance traces and proper termination (series, parallel, or Thevenin)."
  },
  {
    cat: "pcb",
    q: "What is the difference between microstrip and stripline on a PCB?",
    opts: [
      "Microstrip is on an outer layer with one reference plane; stripline is on an inner layer sandwiched between two reference planes",
      "Microstrip uses wider traces; stripline uses narrower traces for the same impedance",
      "Microstrip is for digital signals only; stripline is for analog signals only",
      "Microstrip has higher impedance; stripline always has lower impedance"
    ],
    ans: 0,
    explain: "Microstrip: trace on an outer layer with a reference plane below. The signal propagates partly through the dielectric and partly through air, giving a mixed effective dielectric constant. Faster propagation but more susceptible to EMI. Stripline: trace on an inner layer between two reference planes. Fully enclosed in dielectric — better shielding, less radiation, more consistent impedance, but slightly higher loss. Stripline is preferred for sensitive signals (clocks, RF); microstrip is easier to access for probing/debug."
  },
  {
    cat: "pcb",
    q: "If you reduce the dielectric thickness (bring reference plane closer to the trace), what happens to trace impedance? What must you do to the trace width to compensate?",
    opts: [
      "Impedance increases — make traces narrower to compensate",
      "Impedance decreases — make traces narrower to maintain the target impedance",
      "Impedance stays the same — dielectric thickness doesn't affect impedance",
      "Impedance decreases — make traces wider to compensate"
    ],
    ans: 1,
    explain: "Bringing the reference plane closer increases capacitive coupling to the trace, which lowers impedance (Z₀ ∝ √(L/C) — more C means lower Z₀). To restore the target impedance (e.g., 50Ω), you must make the trace narrower, which reduces capacitance and increases inductance per unit length. This is critical when designing thin PCBs for mobile devices — thinner stackups require narrower controlled-impedance traces, which can be harder to manufacture."
  },
  {
    cat: "pcb",
    q: "What is termination in the context of high-speed PCB signals?",
    opts: [
      "The connector used to end a cable run between two boards",
      "Adding a matched impedance element at the end of a transmission line to absorb signal energy and prevent reflections",
      "The process of cutting traces to exact length during manufacturing",
      "A test procedure that verifies signal integrity after board assembly"
    ],
    ans: 1,
    explain: "Termination places a resistive element at one or both ends of a transmission line to match the line's characteristic impedance, absorbing signal energy and preventing reflections. Types: Series termination (resistor at source — simple, low power, commonly used for point-to-point CMOS signals), parallel termination (resistor to ground/VTT at receiver — needed for buses), and Thevenin termination (resistor divider to VDD and GND). The termination resistance should equal Z₀ of the trace (e.g., 50Ω)."
  },
  // I2C DEEP DIVE
  {
    cat: "embedded",
    q: "Your boss wants to add 40 identical sensors to an I2C bus. What are the three main problems you'll face?",
    opts: [
      "Power consumption, trace length, and clock speed",
      "Address conflicts (only 128 addresses), bus capacitance exceeding 400pF limit, and pull-up resistor current sourcing limits",
      "Data corruption, electromagnetic interference, and software driver complexity",
      "Cost of sensors, PCB area, and firmware memory usage"
    ],
    ans: 1,
    explain: "With 7-bit addressing, I2C supports max 128 addresses, and many sensors have only 1-2 configurable address bits (so maybe 2-4 unique addresses). You'd need I2C multiplexers (like TCA9548A) to create sub-buses. Each device adds ~5-15pF of bus capacitance — 40 devices could add 200-600pF, exceeding the 400pF standard-mode limit, slowing rise times and causing communication failures. Pull-up resistors must sink current for all devices — too many devices means you need stronger pull-ups, but too strong and devices can't pull the line low enough."
  },
  {
    cat: "embedded",
    q: "On an I2C bus, what happens if the pull-up resistor is too large? What if it's too small?",
    opts: [
      "Too large: bus is too fast. Too small: bus is too slow.",
      "Too large: slow rise times, possible communication failures. Too small: excessive current draw, devices can't pull SDA/SCL low enough.",
      "Too large: voltage exceeds 3.3V. Too small: voltage drops below ground.",
      "Pull-up resistor value doesn't matter as long as it's between 1kΩ and 100kΩ."
    ],
    ans: 1,
    explain: "Too large (e.g., 47kΩ): The pull-up current is weak (I = VDD/R), so it takes longer to charge the bus capacitance back to logic high — slow rise times. At higher speeds or with more bus capacitance, signals may not reach valid high level before the next clock edge, causing errors. Too small (e.g., 470Ω): Excessive pull-up current flows when a device pulls the line low (I = 3.3V/470Ω ≈ 7mA). Open-drain outputs have a maximum sink current spec (typically 3mA for standard I2C) — if pull-up current exceeds this, VOL rises above the valid low threshold. Typical values: 2.2kΩ–10kΩ depending on speed and capacitance."
  },
  // EMC
  {
    cat: "pcb",
    q: "Which of the following is NOT a common technique for improving EMC (electromagnetic compatibility) in a PCB design?",
    opts: [
      "Adding shield cans over RF and sensitive analog sections",
      "Using wider traces for all high-speed signals to reduce impedance",
      "Minimizing loop areas in current return paths with solid ground planes",
      "Adding ferrite beads and filtering on I/O lines entering/leaving the board"
    ],
    ans: 1,
    explain: "Wider traces lower DC resistance but don't inherently help EMC — in fact, wider traces can increase capacitive coupling and act as better antennas. Key EMC techniques: minimize current loop areas (solid reference planes), filter I/O lines with ferrite beads and capacitors, use shield cans for RF sections, route sensitive signals on inner stripline layers, keep high-speed clocks short and well-terminated, and ensure proper grounding and decoupling. EMC is about controlling where currents flow — especially return currents."
  },
  // BATTERIES
  {
    cat: "lowpower",
    q: "What happens when a lithium-ion battery is overcharged beyond its rated voltage (e.g., above 4.2V)?",
    opts: [
      "Nothing — the battery chemistry is self-limiting",
      "The battery simply stops accepting charge",
      "Lithium plating on the anode, electrolyte decomposition, gas generation, thermal runaway risk, and potential fire/explosion",
      "The battery's internal resistance decreases permanently, increasing its capacity"
    ],
    ans: 2,
    explain: "Overcharging causes metallic lithium to plate on the anode (instead of intercalating safely), which is irreversible and creates dendrites that can short the cell internally. The electrolyte decomposes, generating gas that swells the pouch cell. This triggers an exothermic chain reaction — thermal runaway — where the cell heats itself faster than it can dissipate heat, potentially leading to fire or explosion. This is why every Li-ion battery MUST have a protection circuit that prevents overvoltage (typically ≥4.25V), undervoltage, and overcurrent."
  },
  // FPGA vs MCU
  {
    cat: "hardware",
    q: "What is the fundamental difference between an FPGA and a microcontroller, and when would you choose an FPGA?",
    opts: [
      "An FPGA is just a faster microcontroller — use it when you need more processing speed",
      "An FPGA implements logic in configurable hardware (parallel) while an MCU executes sequential instructions — choose FPGA for true parallelism, hard real-time, or custom interfaces",
      "An FPGA is cheaper and simpler than an MCU for most applications",
      "An FPGA runs an operating system while an MCU runs bare-metal only"
    ],
    ans: 1,
    explain: "An MCU executes software instructions sequentially (even with interrupts and DMA, it's fundamentally one-thing-at-a-time per core). An FPGA is a sea of configurable logic gates, flip-flops, and routing — you define the actual hardware in HDL (Verilog/VHDL). Everything runs simultaneously in true parallelism. Choose FPGA for: high-speed parallel processing, custom protocol interfaces, deterministic nanosecond-level timing, video/signal processing pipelines, or when no MCU peripheral matches your need. Choose MCU for: general-purpose control, complex algorithms, networking, easier development, lower cost, and lower power."
  },
  // MIPI
  {
    cat: "hardware",
    q: "What is MIPI and why is it ubiquitous in mobile devices?",
    opts: [
      "A power management protocol used between the PMIC and SoC",
      "A family of high-speed serial interfaces (CSI for cameras, DSI for displays) optimized for low power and high bandwidth in mobile",
      "A wireless communication standard for short-range device-to-device links",
      "A memory bus standard that replaced LPDDR in modern smartphones"
    ],
    ans: 1,
    explain: "MIPI (Mobile Industry Processor Interface) Alliance defines several interfaces: CSI (Camera Serial Interface) for image sensors, DSI (Display Serial Interface) for display panels, and others like RFFE (RF front-end control) and SLIMbus (audio). They use differential signaling (D-PHY or C-PHY physical layers) for high bandwidth at low power, with low pin count — critical in space-constrained mobile devices. A modern phone uses MIPI-CSI for all cameras and MIPI-DSI for the display."
  },
  // DIODES & RECTIFIERS (from cheatsheet)
  {
    cat: "analog",
    q: "What is the typical forward voltage drop across a silicon diode, and why does it vary across different diode types?",
    opts: [
      "~1.5V for all diodes — it's a universal constant of semiconductor physics",
      "~0.6–0.7V for silicon PN junction diodes; Schottky diodes are ~0.2–0.3V, and LEDs can be 1.8–3.3V depending on color",
      "~0.1V for all modern diodes due to manufacturing improvements",
      "It depends only on the current flowing through the diode, not the diode type"
    ],
    ans: 1,
    explain: "The forward voltage drop is determined by the semiconductor material and junction type. Silicon PN junctions have a built-in potential of ~0.6–0.7V from the energy barrier at the p-n junction. Schottky diodes use a metal-semiconductor junction with a lower barrier (~0.2–0.3V), making them ideal for low-loss rectification. Germanium diodes drop ~0.3V. LEDs vary by wavelength/material: red ~1.8V, green ~2.2V, blue ~3.3V."
  },
  {
    cat: "analog",
    q: "What is a rectifier and where are they commonly used today?",
    opts: [
      "A circuit that amplifies AC signals for audio applications",
      "An electronic circuit that converts alternating current (AC) into direct current (DC), used in power supplies, battery chargers, and household appliances",
      "A device that regulates voltage to a constant level",
      "A filter that removes high-frequency noise from signals"
    ],
    ans: 1,
    explain: "Rectifiers convert AC to DC using diodes that conduct in only one direction. Half-wave rectifiers use one diode (simple but wastes half the waveform). Full-wave bridge rectifiers use four diodes for better efficiency. They're fundamental in every AC-to-DC power supply — phone chargers, laptop adapters, industrial equipment, and household appliance power stages. Smoothing capacitors are added after rectification to reduce output ripple."
  },
  {
    cat: "analog",
    q: "What is a diode clamp circuit and what is it used for?",
    opts: [
      "A circuit that amplifies diode signals for long-distance transmission",
      "A circuit that uses diodes to limit voltage across a component, protecting it from voltage spikes",
      "A circuit that converts AC to DC using multiple diodes in series",
      "A circuit that measures the forward voltage drop of unknown diodes"
    ],
    ans: 1,
    explain: "A diode clamp uses one or more diodes to restrict the voltage range at a circuit node. Forward-biased diodes conduct when voltage exceeds the clamp level, diverting excess current. This protects sensitive components (like MOSFET gates or IC inputs) from voltage spikes and ESD events. Common implementations include TVS (Transient Voltage Suppressor) diodes and Zener clamps that clip voltages to a defined reference level."
  },
  {
    cat: "analog",
    q: "What is a Zener reference circuit and when would you use it over other voltage reference devices?",
    opts: [
      "A forward-biased diode used for current limiting in LED circuits",
      "A circuit using the reverse breakdown of a Zener diode to provide a stable reference voltage, offering simplicity and low cost",
      "A precision op-amp circuit that generates a reference from the supply voltage",
      "A temperature-compensated crystal oscillator used for voltage calibration"
    ],
    ans: 1,
    explain: "A Zener reference operates a Zener diode in reverse breakdown, where the voltage remains relatively constant over a range of currents. They're commonly used in power supplies, voltage regulators, and circuits requiring a precise reference voltage. Advantages over bandgap references: simplicity, low cost, wide voltage range availability. Disadvantages: lower precision, more temperature drift, and higher noise than dedicated bandgap references or precision ICs."
  },
  // CURRENT SENSING (from cheatsheet)
  {
    cat: "analog",
    q: "What are the main methods for measuring current in a circuit?",
    opts: [
      "Only multimeters can measure current — there are no circuit-based methods",
      "Ammeter (series), shunt resistor (voltage drop), Hall effect sensor (magnetic), current transformer (induction), and Rogowski coil",
      "Current can only be measured by calculating V/R using Ohm's law",
      "Optical sensors that detect electron flow through transparent conductors"
    ],
    ans: 1,
    explain: "Current measurement methods trade off between accuracy, bandwidth, isolation, and insertion loss. Ammeters break the circuit to measure directly. Shunt resistors measure voltage drop (V=IR) — simple and accurate but add losses. Hall effect sensors detect the magnetic field around a conductor for non-contact measurement. Current transformers use electromagnetic induction for isolated AC measurement. Rogowski coils measure the rate of current change and work well for both AC and DC measurement."
  },
  {
    cat: "analog",
    q: "What is the difference between high-side and low-side current sensing, and when do you use each?",
    opts: [
      "High-side senses large currents; low-side senses small currents",
      "High-side measures between power supply and load; low-side measures between load and ground — the choice depends on voltage levels and isolation needs",
      "They are identical techniques with different names",
      "High-side sensing uses digital methods; low-side uses analog"
    ],
    ans: 1,
    explain: "High-side sensing places the sense element between the supply and load, maintaining the load's ground connection — preferred in automotive and industrial applications where the load must be grounded, and it can detect short-to-ground faults. Low-side sensing places it between the load and ground — simpler because the sense voltage is ground-referenced, making it easier to amplify, but it lifts the load ground and cannot detect ground faults. High-side requires a differential amplifier or current-sense amplifier to reject the high common-mode voltage."
  },
  // RESISTOR MODEL & PASSIVES (from cheatsheet)
  {
    cat: "analog",
    q: "What does a realistic circuit model of a resistor include besides the ideal resistance?",
    opts: [
      "Nothing — a resistor is purely resistive at all frequencies",
      "Parasitic capacitance and inductance from the physical construction, which affect behavior at high frequencies",
      "An internal voltage source that generates thermal noise",
      "A built-in temperature sensor for self-calibration"
    ],
    ans: 1,
    explain: "A realistic resistor model includes parasitic series inductance (from the leads and body) and parallel capacitance (from the physical structure and mounting pads). At low frequencies, these are negligible and the component behaves as an ideal resistor. At high frequencies (MHz+), the inductance causes the impedance to rise and the capacitance creates a self-resonant frequency above which the resistor no longer behaves resistively. This is critical for RF design and high-speed decoupling networks."
  },
  {
    cat: "analog",
    q: "What are pull-up and pull-down resistors, and how do you choose their value?",
    opts: [
      "Resistors that physically pull wires up or down on a PCB for routing purposes",
      "Resistors that set a known logic state on floating inputs — higher values for low power, lower values for faster switching and noise immunity",
      "Resistors used to adjust the gain of operational amplifiers",
      "Resistors used in voltage dividers for ADC reference circuits only"
    ],
    ans: 1,
    explain: "Pull-up resistors connect a signal to VDD, pull-down to GND, establishing a defined logic level when the driving source is inactive or tri-stated. Without them, floating inputs pick up noise and cause unpredictable behavior. Value selection involves tradeoffs: higher values (10k–100kΩ) minimize current draw but are slower to charge parasitic capacitance and more susceptible to noise. Lower values (1k–4.7kΩ) provide faster edges and better noise immunity but draw more current. For I2C, typical pull-ups are 2.2k–4.7kΩ."
  },
  {
    cat: "analog",
    q: "What are common failure modes of capacitors?",
    opts: [
      "Capacitors never fail — they are the most reliable passive component",
      "Dielectric breakdown, electrolyte dry-out (in electrolytics), and physical damage — leading to leakage or complete failure",
      "Capacitors only fail from voltage overload, never from aging",
      "Capacitors fail only when used above their rated temperature"
    ],
    ans: 1,
    explain: "Capacitor failure modes depend on type. Electrolytic caps suffer from electrolyte dry-out over time, especially at high temperatures, causing capacitance loss and increased ESR. Ceramic caps can crack from mechanical stress (board flex, thermal shock), creating shorts or opens. All types can experience dielectric breakdown from overvoltage, causing permanent short circuits. Tantalum caps can ignite if subjected to voltage spikes. Understanding failure modes is essential for reliability engineering and derating strategies."
  },
  // BATTERIES (from cheatsheet)
  {
    cat: "lowpower",
    q: "How are lithium-ion batteries commonly charged, and why is this process critical?",
    opts: [
      "Constant voltage only — just apply 4.2V until the battery is full",
      "A two-stage process: Constant Current (CC) charging until max voltage (~4.2V/cell), then Constant Voltage (CV) with tapering current to prevent overcharging",
      "Pulsed charging with alternating high and low current bursts",
      "The charging method doesn't matter as long as you don't exceed the rated current"
    ],
    ans: 1,
    explain: "CC/CV charging maximizes battery capacity and lifespan while preventing dangerous overcharging. In the CC phase, the charger supplies a fixed current (typically 0.5–1C rate) until the cell reaches ~4.2V. Then it switches to CV mode, maintaining 4.2V while current naturally tapers as the cell fills. Charging terminates when current drops below a threshold (typically C/10). This two-stage approach prevents lithium plating, electrolyte decomposition, and thermal runaway that would occur with uncontrolled charging."
  },
  {
    cat: "lowpower",
    q: "What does a Battery Management System (BMS) do, and why is it essential for lithium-ion battery packs?",
    opts: [
      "It only displays the battery percentage to the user",
      "It monitors cell voltages, balances cells, controls temperature, manages charge/discharge, and detects faults to ensure safe operation",
      "It converts battery DC to AC for powering the device",
      "It's optional — lithium-ion batteries can safely operate without one"
    ],
    ans: 1,
    explain: "A BMS is mandatory for multi-cell lithium-ion packs. It continuously monitors each cell's voltage to prevent overvoltage (>4.25V) or undervoltage (<2.5V) — both dangerous. Cell balancing equalizes charge across cells since manufacturing variations cause drift. Temperature monitoring activates protection if cells overheat. State-of-charge (SOC) estimation tracks remaining capacity. Fault detection catches short circuits or cell failures. Without a BMS, cell imbalance accelerates degradation and creates fire/explosion risk."
  },
  {
    cat: "lowpower",
    q: "How do you characterize a battery for a hardware design? What are the key parameters?",
    opts: [
      "Only the voltage matters — all batteries of the same voltage are interchangeable",
      "Capacity (Ah), energy density (Wh/kg), power density (W/kg), cycle life, self-discharge rate, operating temperature range, and charge/discharge rates",
      "Just weight and size — the electronics handle everything else",
      "Only the brand name and price determine battery quality"
    ],
    ans: 1,
    explain: "Battery characterization involves multiple parameters. Capacity (mAh or Ah) is total charge storage. Energy density (Wh/kg or Wh/L) determines runtime per unit weight/volume. Power density (W/kg) limits peak current delivery. Cycle life is the number of charge-discharge cycles before capacity drops below 80%. Self-discharge rate affects shelf life. Operating temperature range impacts both safety and performance. Charge/discharge rates (C-rates) define maximum safe current. All these parameters interact and involve tradeoffs in chemistry and design."
  },
  // POWER ELECTRONICS (from cheatsheet)
  {
    cat: "lowpower",
    q: "What is PWM (Pulse-Width Modulation) and how is it used in a buck converter?",
    opts: [
      "A digital communication protocol for sending data between power ICs",
      "A technique that controls the duty cycle of a square wave to regulate the output voltage by varying the on-time of the power MOSFET switch",
      "A method of measuring power consumption using pulse counting",
      "A filtering technique that removes switching noise from the output"
    ],
    ans: 1,
    explain: "PWM controls the buck converter's output by varying the duty cycle (D = Ton/Tperiod) of the high-side MOSFET switch. The relationship Vout = D × Vin means adjusting the duty cycle directly controls the output voltage. The control loop continuously compares the output to a reference and adjusts D accordingly. Higher duty cycle = higher output voltage. The switching frequency is typically 100kHz–2MHz. PWM allows buck converters to achieve 80–95% efficiency and precise voltage regulation over a wide range of input and output conditions."
  },
  {
    cat: "lowpower",
    q: "How does buck converter performance vary with process, voltage, and temperature (PVT)?",
    opts: [
      "Buck converters are immune to PVT variations once designed",
      "Process variations affect component characteristics, voltage changes impact regulation stability, and temperature affects efficiency and component behavior — all requiring design margin",
      "Only temperature matters — process and voltage have negligible effects",
      "PVT only matters for digital circuits, not power converters"
    ],
    ans: 1,
    explain: "Process variations in manufacturing affect the MOSFET characteristics, control circuitry, and passive components, impacting efficiency and regulation accuracy. Voltage variations at the input can challenge the converter's ability to maintain stable output — lower input may reduce efficiency while higher input increases component stress. Temperature fluctuations alter MOSFET Rds(on), capacitor values, and inductor performance. Countermeasures include adaptive compensation, thermal monitoring, voltage feedforward, and designing with sufficient margin across all PVT corners."
  },
  {
    cat: "lowpower",
    q: "What are the key criteria for selecting a buck converter IC for your design?",
    opts: [
      "Just pick the cheapest one that matches your output voltage",
      "Input voltage range, output voltage, output current capability, switching frequency, efficiency, package size, integrated features, and cost/availability",
      "Only the maximum current rating matters — everything else is the same",
      "Choose based on the manufacturer brand alone"
    ],
    ans: 1,
    explain: "Selecting a buck converter IC requires matching multiple parameters to your application. Input voltage range must cover your supply (with margin). Output voltage and current must meet load requirements. Switching frequency affects inductor/capacitor size and efficiency. Higher efficiency reduces heat and extends battery life. Package size matters for PCB area constraints. Integrated features like overcurrent protection, thermal shutdown, soft-start, and enable pins add reliability. Cost and availability matter for production volume. Always check the IC's efficiency curves at your actual operating point."
  },
  // PCB MANUFACTURING & TESTING (from cheatsheet)
  {
    cat: "npi",
    q: "What are the two main phases of PCB manufacturing, and what does each involve?",
    opts: [
      "Design and testing — manufacturing is fully automated with no distinct phases",
      "PCB fabrication (creating the bare board with copper layers, holes, solder mask) and PCB assembly (placing and soldering components onto the board)",
      "Etching and packaging — components are embedded during etching",
      "Lamination and programming — all boards are pre-programmed during manufacturing"
    ],
    ans: 1,
    explain: "PCB fabrication creates the bare board: it involves board cutting, drilling holes, copper plating (PTH/panel plating), applying dry film photoresist, etching copper traces, adding solder mask and silkscreen legend, applying surface finish (ENIG, HASL, OSP), and electrical testing for opens/shorts. PCB assembly then populates the board: solder paste application via stencil, automated pick-and-place of components, reflow soldering (or wave soldering for through-hole), inspection (AOI, X-ray for BGAs), and functional/quality testing."
  },
  {
    cat: "npi",
    q: "What are some common manufacturing limitations that constrain PCB design?",
    opts: [
      "There are no real limitations — modern fabs can make anything",
      "Minimum trace width/spacing, minimum hole sizes, maximum layer count, board size limits, material constraints, and component placement clearances",
      "Only the number of layers is limited — everything else is flexible",
      "The only constraint is cost — technically anything is possible"
    ],
    ans: 1,
    explain: "PCB design must respect fabrication capabilities. Minimum trace width and spacing are limited by the etching process — standard is ~4mil/4mil, advanced is ~3mil/3mil. Minimum drill hole size is constrained by drill bit availability and plating (~0.2mm minimum). Layer count is limited by lamination process and overall board thickness. Board size is constrained by fabrication equipment and panel dimensions. Material choices (FR-4, Rogers, flex polyimide) affect impedance and high-frequency performance. Component placement requires minimum clearances for pick-and-place accuracy and thermal management."
  },
  {
    cat: "npi",
    q: "What are some common failure modes of PCBs?",
    opts: [
      "PCBs don't really fail — only the components on them fail",
      "Solder joint failures, trace/via breakage, component failures, and laminate issues like delamination or cracking",
      "Only ESD damage causes PCB failures",
      "PCBs only fail from physical impact, never from electrical or thermal stress"
    ],
    ans: 1,
    explain: "PCB failure modes span mechanical, thermal, and electrical causes. Solder joint failures (cracking, cold joints, tin whiskers) are the most common, often from thermal cycling or vibration. Trace/via breakage occurs from excessive current, thermal stress, or mechanical flex — especially in BGA via connections. Component failures range from infant mortality to wear-out. Laminate delamination or cracking can result from moisture absorption, lead-free reflow temperatures, or mechanical stress. Proper design, material selection, and manufacturing process control help prevent these failures."
  },
  {
    cat: "npi",
    q: "What design parameters significantly add cost, time, and complexity to PCB manufacturing?",
    opts: [
      "Only board size affects manufacturing cost",
      "High layer count, tight trace widths/spacing, blind/buried vias, tight tolerances, exotic materials, large board size, high component density, and specialized finishes",
      "Cost is only determined by the number of components, not the board itself",
      "All PCBs cost the same to manufacture regardless of complexity"
    ],
    ans: 1,
    explain: "Many design choices impact manufacturing cost and difficulty. Boards with >4-6 layers cost significantly more. Tight trace/space rules (<4mil) require advanced processes. Blind and buried vias need sequential lamination cycles. Tight tolerances for hole sizes, copper thickness, and registration require more precise equipment. Exotic materials (high-frequency laminates, metal-core boards) increase cost. Larger boards may need specialized panel handling. Dense component placement complicates assembly and rework. Gold plating (ENIG) or other specialized finishes add cost over basic HASL."
  },
  // INDUCTOR CORES (from cheatsheet)
  {
    cat: "inductors",
    q: "What is the purpose of a magnetic core in an inductor, and how do different core materials compare?",
    opts: [
      "Cores are purely structural — they hold the wire in shape but don't affect inductance",
      "Cores increase inductance by providing a high-permeability path for magnetic flux; ferrite works well at high frequencies while iron handles higher currents",
      "All core materials are identical — only the number of wire turns matters",
      "Cores reduce inductance to make smaller components possible"
    ],
    ans: 1,
    explain: "A magnetic core concentrates and enhances the magnetic field, dramatically increasing inductance compared to an air-core coil (L = µN²A/l, where µ is core permeability). Ferrite cores have moderate permeability and low losses at high frequencies (100kHz–MHz), making them ideal for switching power supplies and RF applications. Powdered iron cores handle higher DC currents before saturating but have higher core losses. Laminated steel cores are used at low frequencies (50/60Hz transformers). The core material choice directly impacts the inductor's frequency range, saturation current, and efficiency."
  }
];

// Shuffle helper
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// SCREENS
const SCREEN = { HOME: 0, CATEGORY: 1, QUIZ: 2, RESULT: 3, REVIEW: 4, NOTES: 5, NOTES_DETAIL: 6, RESOURCES: 7, FLASHCARD: 8, FLASH_REVIEW: 9 };

const STUDY_NOTES = [
  {
    id: "nmos-structure",
    title: "N-Channel MOSFET Structure",
    category: "MOSFETs",
    icon: "🔀",
    color: "#47FFE8",
    diagram: "nmos",
    content: [
      { heading: "Physical Structure", text: "An N-channel MOSFET is built on a P-type silicon substrate. Two heavily doped N+ regions form the Source and Drain. A thin layer of silicon dioxide (SiO₂) insulates the metal/polysilicon Gate from the substrate. The region between Source and Drain under the gate oxide is the Channel region." },
      { heading: "How It Turns On", text: "With VGS = 0, no channel exists — the two N+ regions are isolated by the P-type body (two back-to-back diodes). Applying a positive VGS attracts electrons to the surface under the gate, forming an N-type inversion layer (channel) that connects Source to Drain. This occurs when VGS exceeds the threshold voltage Vth." },
      { heading: "Regions of Operation", text: "Cutoff (VGS < Vth): No channel, no current. Linear/Triode (VGS > Vth, VDS small): Channel exists end-to-end, MOSFET acts like a voltage-controlled resistor. Saturation (VGS > Vth, VDS > VGS−Vth): Channel pinches off near drain, current is controlled mainly by VGS — this is the amplification region." },
      { heading: "Key Parameters", text: "Vth (threshold voltage): ~0.3–0.7V for modern processes. Rds(on): drain-source resistance when fully on (mΩ range for power MOSFETs). gm (transconductance): how effectively gate voltage controls drain current. Cgs, Cgd: parasitic capacitances that limit switching speed." }
    ]
  },
  {
    id: "pmos-structure",
    title: "P-Channel MOSFET Structure",
    category: "MOSFETs",
    icon: "🔀",
    color: "#47FFE8",
    diagram: "pmos",
    content: [
      { heading: "Physical Structure", text: "A P-channel MOSFET is the complement of NMOS — built on an N-type substrate (or N-well). Two heavily doped P+ regions form Source and Drain. The gate oxide and gate electrode are identical in construction to NMOS." },
      { heading: "How It Turns On", text: "A PMOS is 'on' when VGS is negative (gate voltage is below source voltage). This attracts holes to form a P-type inversion layer channel. In CMOS circuits, the PMOS source connects to VDD, so pulling the gate LOW turns it on — the opposite of NMOS." },
      { heading: "Why PMOS Is Slower", text: "Hole mobility in silicon (~200 cm²/V·s) is roughly 2–3× lower than electron mobility (~450 cm²/V·s). For the same dimensions, a PMOS transistor has higher resistance and lower current drive than NMOS. To match NMOS performance, PMOS transistors are made 2–3× wider, using more die area." },
      { heading: "CMOS Pairing", text: "CMOS logic pairs NMOS (pull-down to GND) with PMOS (pull-up to VDD). For any static input, one is ON and the other OFF — no DC path from VDD to GND. This eliminates static power consumption, which is why CMOS dominates all modern digital design." }
    ]
  },
  {
    id: "cmos-inverter",
    title: "CMOS Inverter Circuit",
    category: "MOSFETs",
    icon: "🔀",
    color: "#47FFE8",
    diagram: "cmos",
    content: [
      { heading: "Circuit Structure", text: "The simplest CMOS gate: one PMOS with source tied to VDD, one NMOS with source tied to GND. Gates are connected together (input), drains are connected together (output). When input is HIGH, NMOS is ON and PMOS is OFF → output is LOW. When input is LOW, PMOS is ON and NMOS is OFF → output is HIGH." },
      { heading: "Zero Static Power", text: "In either stable state, there is always one transistor OFF in the VDD-to-GND path. No DC current flows. Power is only consumed during transitions (dynamic power = CV²f) and from leakage. This property scales to all CMOS logic gates — NAND, NOR, and complex gates." },
      { heading: "Switching Characteristics", text: "During transitions, both transistors are momentarily ON, creating a brief short-circuit current (crowbar current). The voltage transfer curve (VTC) shows a sharp transition around VDD/2, giving excellent noise margins. Rise/fall times depend on transistor sizes and load capacitance." },
      { heading: "Sizing", text: "Since PMOS is weaker than NMOS, the PMOS is typically made 2–3× wider to balance rise and fall times. This is called 'beta ratio matching' and ensures symmetric switching behavior. In standard cells, this ratio is fixed by the cell library." }
    ]
  },
  {
    id: "mosfet-power",
    title: "Power MOSFET & Switching",
    category: "MOSFETs",
    icon: "🔀",
    color: "#47FFE8",
    diagram: "power_mosfet",
    content: [
      { heading: "Power MOSFET vs Signal MOSFET", text: "Power MOSFETs are designed for high current (amps to hundreds of amps) and high voltage (tens to hundreds of volts). They use a vertical structure (current flows top-to-bottom through the die) rather than lateral, giving much lower Rds(on). Common packages: TO-220, D2PAK, QFN." },
      { heading: "Key Specs for Selection", text: "Rds(on): Lower is better for conduction loss (P = I²R). VDS(max): Must exceed your rail voltage with margin. Qg (gate charge): Determines switching speed and gate driver requirements. SOA (Safe Operating Area): Defines voltage/current limits the device can handle." },
      { heading: "Switching Losses", text: "During each transition, the MOSFET passes through the linear region where both voltage and current are non-zero, dissipating power. Total loss = conduction loss + switching loss. At high frequencies (>100kHz), switching losses can dominate. Gate charge (Qg) and Miller capacitance (Cgd) are the main switching speed limiters." },
      { heading: "Gate Drive", text: "Power MOSFETs need proper gate drivers that can source/sink high peak currents to charge/discharge Cgs and Cgd quickly. Insufficient gate drive causes slow switching → high losses → thermal failure. Bootstrap circuits or charge pumps are used for high-side NMOS switches." }
    ]
  },
  {
    id: "bjt-vs-mosfet",
    title: "BJT vs MOSFET Comparison",
    category: "MOSFETs",
    icon: "🔀",
    color: "#47FFE8",
    diagram: "bjt_vs_fet",
    content: [
      { heading: "Control Mechanism", text: "BJT: Current-controlled. Base current (Ib) controls collector current (Ic = β×Ib). Always draws base current when on. MOSFET: Voltage-controlled. Gate voltage creates the channel. Essentially zero DC gate current (only charges capacitance during switching)." },
      { heading: "Input Impedance", text: "BJT: Moderate input impedance (kΩ range) — base-emitter junction is a forward-biased diode. MOSFET: Extremely high input impedance (>10¹² Ω at DC) — gate is insulated by oxide. This makes MOSFETs ideal for high-impedance sensor interfaces." },
      { heading: "Speed & Scaling", text: "MOSFETs switch faster (no minority carrier storage time) and scale to nanometer dimensions for VLSI. BJTs have higher transconductance (gm) per unit current, making them better for some analog circuits. BJTs also have lower 1/f noise." },
      { heading: "When to Use Each", text: "MOSFET: Digital logic, power switching, CMOS ICs, high-impedance inputs. BJT: Precision analog (bandgap references, current mirrors), very low noise amplifiers, high-current linear regulators, and when you need high gm at low current." }
    ]
  },
  {
    id: "inductor-basics",
    title: "How Inductors Work",
    category: "Inductors",
    icon: "🧲",
    color: "#FF9F47",
    diagram: "inductor",
    content: [
      { heading: "Basic Principle", text: "Current through a wire creates a magnetic field. Coiling the wire concentrates the field. When current changes, the changing magnetic field induces a voltage (EMF) that opposes the change — this is self-inductance. The relationship is V = L × di/dt." },
      { heading: "Energy Storage", text: "An inductor stores energy in its magnetic field: E = ½LI². Unlike a capacitor (which stores energy in an electric field), an inductor resists changes in current rather than voltage. It 'wants' to maintain constant current." },
      { heading: "Inductance Formula", text: "For a solenoid: L = µN²A/l where µ = core permeability, N = turns, A = cross-sectional area, l = length. Key insight: L scales with N² — doubling turns quadruples inductance. A ferrite core (µr ~ 1000–10,000) dramatically increases L." },
      { heading: "Practical Behavior", text: "At DC (steady state): inductor is a short circuit (just wire resistance). At high frequencies: inductor impedance (XL = 2πfL) becomes very large — it blocks AC. This is why inductors are used in power supply filters and RF chokes." }
    ]
  },
  {
    id: "inductor-types",
    title: "Inductor Types & Applications",
    category: "Inductors",
    icon: "🧲",
    color: "#FF9F47",
    diagram: "inductor_types",
    content: [
      { heading: "Air Core", text: "No magnetic core — just wire coils. Linear (no saturation), very low inductance. Used in high-frequency RF circuits where core losses would be unacceptable. Inductance is fixed and predictable." },
      { heading: "Ferrite Core", text: "Ferrite (iron oxide ceramic) cores provide high permeability with low eddy current losses at high frequencies. Used in switch-mode power supplies, EMI filters, and transformers. Come in many shapes: toroids, E-cores, drum cores." },
      { heading: "Power Inductors", text: "Designed for DC-DC converters — must handle high DC current without saturating. Key specs: inductance value, saturation current (Isat), DCR (DC resistance), and rated current. Shielded types reduce EMI." },
      { heading: "Ferrite Beads", text: "Special inductors optimized for loss, not energy storage. They absorb RF noise as heat. Characterized by impedance at 100MHz rather than inductance in henries. Used on power pins, I/O lines, and between analog/digital sections." }
    ]
  },
  {
    id: "faraday-lenz",
    title: "Faraday's Law & Lenz's Law",
    category: "Inductors",
    icon: "🧲",
    color: "#FF9F47",
    diagram: "faraday",
    content: [
      { heading: "Faraday's Law", text: "A changing magnetic flux through a loop induces an EMF: V = −N × dΦ/dt. More turns (N) = more voltage. Faster flux change = more voltage. This is the operating principle of generators, transformers, and inductors." },
      { heading: "Lenz's Law", text: "The negative sign in Faraday's law: the induced EMF always acts to oppose the change that created it. If flux increases, the induced current creates a field opposing the increase. This is energy conservation — without it, you'd have perpetual motion." },
      { heading: "Mutual Inductance", text: "When two coils share magnetic flux, changing current in one induces voltage in the other: V₂ = M × di₁/dt. The coupling coefficient k (0 to 1) describes how much flux is shared. k ≈ 1 for tightly wound transformer coils; k ≈ 0 for well-separated inductors." },
      { heading: "Practical Consequences", text: "Flyback voltage: Opening a switch on an inductive load causes V = L×di/dt to spike (dt is very small). This can destroy transistors — always use flyback/freewheeling diodes. Transformers use mutual inductance for voltage scaling and galvanic isolation." }
    ]
  },
  {
    id: "comm-protocols",
    title: "SPI vs I2C vs UART",
    category: "Embedded",
    icon: "⚡",
    color: "#E8FF47",
    diagram: "protocols",
    content: [
      { heading: "UART (Asynchronous)", text: "Point-to-point, no clock line. Uses start/stop bits for framing. TX and RX lines (full duplex). Typical speeds: 9600–115200 baud. Simple but slow, no built-in addressing. Best for: debug consoles, GPS modules, Bluetooth modules." },
      { heading: "SPI (Synchronous)", text: "Master-slave with shared clock (SCK). Four signals: SCK, MOSI, MISO, CS. Full duplex, very fast (up to 100MHz+). One CS pin per slave device. No addressing overhead. Best for: flash memory, displays, ADCs, high-speed sensors." },
      { heading: "I2C (Synchronous)", text: "Two wires only: SDA (data) + SCL (clock). Supports up to 127 devices with 7-bit addressing. Half duplex. Speeds: 100kHz (standard), 400kHz (fast), 3.4MHz (high-speed). Best for: sensors, EEPROMs, RTCs, configuration interfaces." },
      { heading: "When to Use Which", text: "Need speed? → SPI. Need to connect many devices with few pins? → I2C. Need simple point-to-point debug/config link? → UART. Many systems use all three: SPI for flash, I2C for sensors, UART for debug." }
    ]
  },
  {
    id: "ldo-regulator",
    title: "LDO Linear Regulator",
    category: "Power",
    icon: "🔋",
    color: "#FF6B47",
    diagram: "ldo",
    content: [
      { heading: "What Is an LDO?", text: "A Low Dropout Regulator is a linear voltage regulator. It uses a pass transistor (usually a PMOS MOSFET) in its linear region to drop the excess voltage from input to output. 'Low dropout' means it can regulate even when Vin is only slightly above Vout (dropout < 200mV for good LDOs)." },
      { heading: "How It Works", text: "An error amplifier compares the output voltage (via a resistor divider) to an internal reference. If Vout drops, the amplifier drives the pass transistor harder, increasing current flow. If Vout rises, the pass transistor is driven less. This negative feedback loop maintains a constant output voltage." },
      { heading: "Efficiency & Heat", text: "Efficiency = Vout/Vin. The excess voltage is dissipated as heat in the pass transistor: P = (Vin−Vout) × Iload. For 3.7V→1.8V at 500mA, that's 0.95W of heat — significant in mobile devices. LDOs are only efficient when Vin ≈ Vout." },
      { heading: "When to Use", text: "LDOs excel at: noise-sensitive analog/RF rails (very low output noise), low-current loads (<100mA), post-regulation after a buck converter for clean power, and situations where Vin is close to Vout (e.g., 3.3V→3.0V where efficiency is 91%). Simple: just input cap, output cap, and the LDO IC." }
    ]
  },
  {
    id: "buck-converter",
    title: "Buck (Step-Down) Converter",
    category: "Power",
    icon: "🔋",
    color: "#FF6B47",
    diagram: "buck",
    content: [
      { heading: "What Is a Buck Converter?", text: "A switching regulator that converts a higher DC voltage to a lower one with high efficiency (85–95%). It rapidly switches the input on/off with a MOSFET, then the inductor-capacitor (LC) filter smooths the pulsed energy into a steady DC output. The duty cycle D = Vout/Vin controls the ratio." },
      { heading: "Switch-ON Phase", text: "The high-side MOSFET closes, applying Vin across the inductor. Inductor current ramps up (V = L×di/dt), storing energy in the magnetic field. Current flows from Vin through the MOSFET, through the inductor, to the load and output capacitor." },
      { heading: "Switch-OFF Phase", text: "The MOSFET opens. The inductor's magnetic field collapses, maintaining current flow through the freewheeling diode (or synchronous low-side MOSFET) to the load. Inductor current ramps down. The output capacitor supplements the current during this phase, smoothing the output." },
      { heading: "Key Design Parameters", text: "Switching frequency (100kHz–5MHz): higher = smaller L and C, but more switching loss. Inductor value: larger L = less current ripple but slower transient response. Output capacitance: smooths voltage ripple. In mobile PMICs, buck converters run at 1–4MHz with tiny 0.47–2.2µH inductors." }
    ]
  },
  {
    id: "boost-converter",
    title: "Boost (Step-Up) Converter",
    category: "Power",
    icon: "🔋",
    color: "#FF6B47",
    diagram: "boost",
    content: [
      { heading: "What Is a Boost Converter?", text: "A switching regulator that converts a lower DC voltage to a higher one. Uses the same core components as a buck (MOSFET switch, inductor, diode, capacitor) but in a different topology. Output voltage is always ≥ input: Vout = Vin / (1−D). Efficiency typically 80–93%." },
      { heading: "Switch-ON Phase", text: "The low-side MOSFET closes, shorting the inductor to ground. Current ramps up through the inductor, storing energy in its magnetic field. The output capacitor alone supplies the load during this phase (the diode is reverse-biased, isolating the output)." },
      { heading: "Switch-OFF Phase", text: "The MOSFET opens. The inductor's stored energy forces current through the diode into the output capacitor and load. The inductor voltage adds to the input voltage (Vout = Vin + VL), achieving a voltage higher than the input. The diode prevents the output cap from discharging back." },
      { heading: "Applications", text: "Boosting a single Li-ion cell (3.0–4.2V) to 5V for USB output. LED backlights that need 20–40V from a 3.7V battery. Energy harvesting from solar cells or thermoelectric generators where source voltage is very low. Often paired with buck converters in battery systems for both step-up and step-down needs." }
    ]
  }
  ,
  {
    id: "diode-iv-curve",
    title: "Diode IV Curve & Types",
    category: "Analog",
    icon: "〰️",
    color: "#FF47A4",
    diagram: "diode_iv",
    content: [
      { heading: "The IV Curve", text: "The IV (current-voltage) curve shows the relationship between voltage across a diode and the current flowing through it. In forward bias, the diode exhibits an exponential increase in current as voltage increases past the 'knee' voltage. In reverse bias, the diode has very high resistance with only a small leakage current until the breakdown voltage is reached." },
      { heading: "Silicon PN Junction", text: "Standard silicon diodes have a forward voltage drop of ~0.6–0.7V. This value comes from the energy required to overcome the potential barrier at the p-n junction. Leakage current in reverse bias is typically <20µA for silicon." },
      { heading: "Schottky Diodes", text: "Schottky diodes use a metal-semiconductor junction instead of a p-n junction, giving a lower forward drop of ~0.2–0.3V. They switch faster (no minority carrier storage) and are ideal for high-frequency rectification and clamping circuits." },
      { heading: "Zener & Breakdown", text: "Zener diodes are designed to operate in reverse breakdown at a specific, stable voltage. The Zener/avalanche breakdown region provides a relatively constant voltage over a range of currents, making them useful as voltage references and clamps. Common Zener voltages range from 2.4V to 200V." }
    ]
  },
  {
    id: "filter-frequency-responses",
    title: "Filter Frequency Responses",
    category: "Analog",
    icon: "〰️",
    color: "#FF47A4",
    diagram: "filter_responses",
    content: [
      { heading: "Low-Pass Filter (LPF)", text: "Allows frequencies below the cutoff frequency (fc) to pass while attenuating higher frequencies. The simplest implementation is an RC circuit with R in series and C to ground. Cutoff: fc = 1/(2πRC). Rolloff: -20dB/decade per pole. Used for anti-aliasing, noise filtering, and signal smoothing." },
      { heading: "High-Pass Filter (HPF)", text: "Allows frequencies above fc to pass while blocking lower frequencies including DC. Implemented with C in series and R to ground (opposite of LPF). Same cutoff formula: fc = 1/(2πRC). Used for AC coupling, removing DC offset, and audio crossover networks." },
      { heading: "Band-Pass Filter (BPF)", text: "Passes a specific range of frequencies between a lower and upper cutoff frequency while rejecting frequencies outside this band. Can be built by cascading a high-pass and low-pass filter, or using an RLC resonant circuit. Used in radio tuning, audio equalization, and communication systems." },
      { heading: "Band-Stop (Notch) Filter", text: "Rejects a specific range of frequencies while passing everything else — the opposite of a band-pass filter. A common application is a 50/60Hz notch filter to reject mains power interference from sensitive analog measurements. Q factor determines the width of the rejected band." }
    ]
  },
  {
    id: "rc-circuit-basics",
    title: "RC Filter Circuits",
    category: "Analog",
    icon: "〰️",
    color: "#FF47A4",
    diagram: "rc_circuits",
    content: [
      { heading: "Low-Pass Filter Circuit", text: "Series R with C to ground. Output taken across C. At low frequencies, Xc is high so most voltage appears across C (output). At high frequencies, Xc is low so C shorts to ground. Gain: Av = Vout/Vin = Xc/√(R²+Xc²). At cutoff: Xc = R, gain = -3dB." },
      { heading: "High-Pass Filter Circuit", text: "Series C with R to ground. Output taken across R. At high frequencies, Xc is low so signal passes through C to R. At low frequencies, Xc is high and blocks the signal. Gain: Av = R/√(R²+Xc²). At cutoff: Xc = R, gain = -3dB." },
      { heading: "Cutoff Frequency", text: "For both LPF and HPF: fc = 1/(2πRC). At this frequency, the output is attenuated by -3dB (70.7% of input voltage). The -3dB point represents the half-power point. Above/below fc (depending on filter type), attenuation increases at -20dB/decade." },
      { heading: "Voltage Divider Analogy", text: "An RC filter is essentially a frequency-dependent voltage divider. In a low-pass filter, Vout = Vin × R₂/(R₁+R₂) where R₂ is replaced by Xc. Since Xc changes with frequency, the division ratio changes — this is how filtering occurs." }
    ]
  },
  {
    id: "current-sensing",
    title: "Current Sensing Methods",
    category: "Analog",
    icon: "〰️",
    color: "#FF47A4",
    diagram: "current_sense",
    content: [
      { heading: "Shunt Resistor", text: "A low-value resistor placed in series with the load. Measure the voltage drop (V=IR) and calculate current. Simple, accurate, low cost. Drawback: power dissipation (P=I²R) in high-current applications. Typical values: 1mΩ to 100mΩ." },
      { heading: "Hall Effect Sensor", text: "Detects the magnetic field generated by current-carrying conductors. Outputs a proportional voltage or current. Non-contact measurement provides galvanic isolation. Works for both AC and DC. Lower accuracy than shunt resistors but zero insertion loss." },
      { heading: "High-Side vs Low-Side", text: "High-side sensing measures between supply and load — maintains load ground reference, detects shorts to ground, but requires common-mode rejection of the supply voltage. Low-side sensing measures between load and ground — simpler signal conditioning (ground-referenced) but lifts the load ground slightly and can't detect ground faults." },
      { heading: "Current Transformer & Rogowski", text: "Current transformers use electromagnetic induction to measure AC current with isolation — common in power monitoring. Rogowski coils are flexible, clip-on sensors that measure the rate of current change (di/dt), suitable for both AC and pulsed DC measurement in power electronics." }
    ]
  },
  {
    id: "battery-charging",
    title: "Li-ion Battery Charging (CC/CV)",
    category: "Power",
    icon: "🔋",
    color: "#FF6B47",
    diagram: "cc_cv_charging",
    content: [
      { heading: "Constant Current (CC) Phase", text: "The charger supplies a fixed current (typically 0.5C to 1C rate) to the battery. Cell voltage rises gradually from ~3.0V toward the maximum voltage (~4.2V per cell). This phase delivers the bulk of the charge — typically reaching 70-80% capacity." },
      { heading: "Constant Voltage (CV) Phase", text: "Once the cell reaches 4.2V, the charger switches to maintaining a constant voltage. Current naturally tapers as the cell's internal chemistry reaches equilibrium. Charging terminates when current drops below a threshold (typically C/10 or C/20)." },
      { heading: "Why This Matters", text: "Exceeding 4.2V causes lithium plating, electrolyte decomposition, and thermal runaway risk. Charging too fast generates heat and accelerates degradation. The CC/CV approach maximizes capacity while staying within safe electrochemical limits. This two-stage process is why every Li-ion battery requires a dedicated charge management IC." },
      { heading: "Battery Management System", text: "Multi-cell packs need a BMS that monitors individual cell voltages, performs cell balancing, monitors temperature, manages charge/discharge cutoffs, estimates state-of-charge (SOC), and detects faults. The BMS is a safety-critical system that prevents catastrophic battery failures." }
    ]
  }
];

const RESOURCES = [
  { category: "Textbooks & References", items: [
    { name: "Sedra/Smith — Microelectronic Circuits", desc: "The gold standard for analog/MOSFET theory", url: "https://www.amazon.com/Microelectronic-Circuits-Electrical-Computer-Engineering/dp/0199339139" },
    { name: "Razavi — Design of Analog CMOS Integrated Circuits", desc: "Deep dive into CMOS analog design and transistor-level circuits", url: "https://www.amazon.com/Design-Analog-CMOS-Integrated-Circuits/dp/0072524936" },
    { name: "Horowitz & Hill — The Art of Electronics", desc: "Practical EE bible covering everything from transistors to embedded systems", url: "https://www.amazon.com/Art-Electronics-Paul-Horowitz/dp/0521809266" },
    { name: "Howard Johnson — High Speed Digital Design", desc: "Essential reference for signal integrity and PCB design", url: "https://www.amazon.com/High-Speed-Digital-Design-Handbook/dp/0133957241" },
  ]},
  { category: "Online Courses & Tutorials", items: [
    { name: "MIT OpenCourseWare — Circuits & Electronics (6.002)", desc: "Free MIT course covering fundamental circuit analysis", url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/" },
    { name: "All About Circuits", desc: "Free comprehensive electronics textbook and community", url: "https://www.allaboutcircuits.com/textbook/" },
    { name: "EEVblog YouTube Channel", desc: "Dave Jones' deep-dives into practical EE, teardowns, and lab tutorials", url: "https://www.youtube.com/@EEVblog" },
    { name: "Neso Academy — Electronics", desc: "Clear, structured video lectures on analog and digital electronics", url: "https://www.youtube.com/@nesaborad" },
  ]},
  { category: "Interview Prep & Practice", items: [
    { name: "Glassdoor — Hardware Engineer Interview Questions", desc: "Real interview questions from Google, Apple, Meta hardware roles", url: "https://www.glassdoor.com/Interview/hardware-engineer-interview-questions-SRCH_KO0,17.htm" },
    { name: "Toptal — Embedded Systems Interview Questions", desc: "Curated technical questions for embedded engineer interviews", url: "https://www.toptal.com/embedded/interview-questions" },
    { name: "InterviewBit — Embedded Systems Questions", desc: "Practice problems with detailed explanations", url: "https://www.interviewbit.com/embedded-systems-interview-questions/" },
  ]},
  { category: "Datasheets & Tools", items: [
    { name: "Texas Instruments — Power Supply Design Tool (WEBENCH)", desc: "Free tool to design and simulate buck/boost/LDO circuits", url: "https://www.ti.com/design-resources/design-tools-simulation/webench-power-designer.html" },
    { name: "Altium — PCB Design Guide", desc: "Practical PCB layout and design rules reference", url: "https://resources.altium.com/pcb-design-blog" },
    { name: "DigiKey — Reference Designs & Application Notes", desc: "Thousands of reference designs and component selection guides", url: "https://www.digikey.com/reference-designs/en" },
    { name: "Saturn PCB Toolkit", desc: "Free calculator for trace width, via current, impedance, and more", url: "https://saturnpcb.com/saturn-pcb-toolkit/" },
  ]}
];

const FLASHCARDS = [
  // MOSFETS & TRANSISTORS
  { cat: "mosfets", q: "Explain how an N-channel enhancement-mode MOSFET turns on. What physically happens in the silicon when you apply a gate voltage?", answer: "When a positive VGS exceeding Vth is applied, the electric field from the gate repels holes in the P-type body away from the surface and attracts minority carrier electrons. These electrons form a thin N-type inversion layer (channel) between the N+ source and drain regions. This channel provides a conductive path, and current can flow from drain to source. The channel depth and conductivity increase with higher VGS above Vth." },
  { cat: "mosfets", q: "What is the difference between a MOSFET and a BJT? When would you choose one over the other?", answer: "A MOSFET is voltage-controlled (gate voltage controls drain current) with essentially zero DC gate current due to the insulated gate oxide. A BJT is current-controlled (base current controls collector current via β). MOSFETs have nearly infinite input impedance, switch faster (no minority carrier storage), and scale to nanometer dimensions — ideal for CMOS logic and power switching. BJTs have higher transconductance per unit current and lower 1/f noise — better for precision analog circuits, bandgap references, and low-noise amplifiers." },
  { cat: "mosfets", q: "What is CMOS and why does it have essentially zero static power consumption?", answer: "CMOS (Complementary MOS) pairs an NMOS pull-down network with a PMOS pull-up network. For any stable input state, one network is fully ON (providing a low-resistance path to either VDD or GND) while the other is fully OFF. Since there's no DC path from VDD to GND in either stable state, no static current flows. Power is only consumed during switching transitions (dynamic power = αCV²f) and from subthreshold leakage. This property is why CMOS dominates all modern digital ICs." },
  { cat: "mosfets", q: "What is Rds(on) in a power MOSFET and why does it matter? How does it change with temperature?", answer: "Rds(on) is the drain-to-source resistance when the MOSFET is fully enhanced (on). It determines conduction losses: P = I² × Rds(on). Lower Rds(on) means less wasted power and heat. Rds(on) has a positive temperature coefficient — it increases as the device heats up (roughly 0.4–0.7%/°C). This is actually beneficial for paralleling MOSFETs: a hotter device's higher resistance naturally diverts current to cooler devices, preventing thermal runaway (unlike BJTs which have a negative temp coefficient and can thermally run away)." },
  { cat: "mosfets", q: "Explain what latch-up is in CMOS circuits and how to prevent it.", answer: "Latch-up occurs when parasitic PNP and NPN BJTs formed by the P-substrate, N-well, and diffusion regions create a positive-feedback SCR (thyristor) structure. If triggered (by ESD, voltage spikes exceeding rails, or substrate injection), this SCR latches into a low-impedance state, shorting VDD to GND with potentially destructive current. Prevention: guard rings around N-wells with frequent substrate/well contacts, keeping I/O voltages within rail limits, proper ESD structures, using adequate decoupling, and following latch-up design rules with sufficient well-tap spacing." },
  // INDUCTORS & MAGNETICS
  { cat: "inductors", q: "Explain in your own words what inductance is and why an inductor opposes changes in current.", answer: "Inductance is the property of a conductor (typically a coil) that stores energy in a magnetic field when current flows through it. When current changes, the magnetic field changes, which by Faraday's law induces a voltage (EMF) across the inductor. By Lenz's law, this induced EMF opposes the change that created it — if current tries to increase, the induced voltage pushes back against the increase, and vice versa. The relationship is V = L × di/dt. The inductor doesn't oppose steady current (that's just wire resistance), only changes in current." },
  { cat: "inductors", q: "Why do you need a flyback diode across an inductive load when switching it with a transistor?", answer: "When the transistor turns off, it tries to instantly stop current through the inductor. But inductors resist changes in current (V = L × di/dt). With dt approaching zero, the voltage spike approaches infinity — in practice, it can be hundreds or thousands of volts, far exceeding the transistor's breakdown voltage and destroying it. A flyback diode provides an alternative current path: when the switch opens, the inductor's collapsing magnetic field drives current through the diode, allowing the energy to dissipate gradually and safely. The voltage is clamped to about one diode drop above the supply." },
  { cat: "inductors", q: "What is the role of the inductor in a buck converter? Describe what happens during the switch-on and switch-off phases.", answer: "Switch ON: The high-side MOSFET connects Vin to the inductor. Since Vin > Vout, a positive voltage appears across the inductor, and current ramps up linearly (di/dt = (Vin-Vout)/L), storing energy in the magnetic field. Switch OFF: The MOSFET opens and the inductor's magnetic field collapses, maintaining current flow through the freewheeling diode to the load. Current ramps down (di/dt = -Vout/L) as stored energy transfers to the load. The output capacitor smooths the ripple. The inductor is essentially an energy shuttle, accepting energy in chunks from the input and delivering it smoothly to the output." },
  // EMBEDDED SYSTEMS
  { cat: "embedded", q: "Compare SPI, I2C, and UART. When would you choose each one?", answer: "UART: Asynchronous, point-to-point, 2 wires (TX/RX) + GND. No clock — both sides agree on baud rate. Simple but slow (~115kbps typical). Use for: debug consoles, GPS modules, Bluetooth. SPI: Synchronous, master-slave, 4+ wires (SCK, MOSI, MISO, CS). Full duplex, very fast (up to 100MHz+). One CS per slave. Use for: flash memory, displays, high-speed ADCs. I2C: Synchronous, multi-master, just 2 wires (SDA, SCL). Half duplex, 7-bit addressing for up to 127 devices. Slower (100kHz–3.4MHz). Use for: sensors, EEPROMs, configuration. Choose based on: speed needs → SPI; pin count constraints → I2C; simplicity → UART." },
  { cat: "embedded", q: "What does the 'volatile' keyword mean in embedded C? Give a concrete example of when forgetting it causes a bug.", answer: "The 'volatile' qualifier tells the compiler that a variable's value can change at any time outside the normal program flow — so it must re-read the variable from memory every time it's accessed, rather than caching it in a register. Example bug: A hardware status register at a memory-mapped address is read in a while loop waiting for a 'ready' bit. Without volatile, the compiler optimizes the loop to read the register once into a register and loop forever on that cached value — the program hangs because it never sees the hardware update. Same issue with variables shared between an ISR and main code: the ISR updates it, but main() never re-reads it from RAM." },
  { cat: "embedded", q: "What is a watchdog timer and why is it critical in production embedded systems?", answer: "A watchdog timer is a hardware countdown timer that resets the system if software doesn't periodically 'kick' or 'feed' it within a configured timeout. It's a last-resort recovery mechanism for firmware lockups — infinite loops, deadlocks, stack overflows, or unanticipated hardware states. In production mobile/battery devices, there's no human to press a reset button. Without a watchdog, a hung device stays hung until the battery dies. Implementation: the main loop or a dedicated task must write to the watchdog register at regular intervals. If it fails to do so (because firmware is stuck), the watchdog fires and resets the MCU." },
  // PCB & BOARD DESIGN
  { cat: "pcb", q: "What is controlled impedance on a PCB and why does it matter for high-speed signals?", answer: "At high frequencies, PCB traces behave as transmission lines with a characteristic impedance determined by trace width, dielectric thickness, dielectric constant, and copper weight. If this impedance doesn't match the source and load (typically 50Ω single-ended or 90-100Ω differential), signal energy reflects at impedance boundaries, causing ringing, overshoot, data errors, and EMI. Controlled impedance means the PCB is designed and fabricated so traces maintain a specific impedance along their entire length. The fab house verifies this with TDR (Time Domain Reflectometry) measurements on test coupons included in the panel." },
  { cat: "pcb", q: "Describe a proper 6-layer PCB stackup for a mobile device and explain why each layer is placed where it is.", answer: "A recommended 6-layer stackup: Sig-GND-Sig-PWR-GND-Sig. Top signal layer: most critical/high-speed traces routed here with an immediately adjacent ground plane (layer 2) providing a solid return path and controlled impedance reference. Inner signal layer (layer 3): secondary routing, referenced to ground above and power below. Power-Ground pair (layers 4-5): close spacing creates distributed decoupling capacitance across the board. Bottom signal layer: additional routing referenced to the ground plane on layer 5. Every signal layer has an adjacent reference plane, which is the key requirement for signal integrity and EMI control." },
  // LOW POWER DESIGN
  { cat: "lowpower", q: "Explain the difference between a buck converter and an LDO. When would you use each in a mobile device?", answer: "A buck converter is a switching regulator: it chops the input voltage with a MOSFET switch at high frequency, then an LC filter smooths the output. Efficiency is 80-95% regardless of the Vin/Vout ratio. An LDO is a linear regulator: a pass transistor drops the excess voltage as heat. Efficiency = Vout/Vin, so it's wasteful with large voltage drops. Use buck for: main power rails with significant current draw (processor core, memory) — efficiency saves battery life and reduces heat. Use LDO for: noise-sensitive analog/RF rails where switching noise is unacceptable, low-current loads, or post-regulation after a buck to get very clean power. Many mobile designs use both: buck for bulk conversion, LDO for final cleanup." },
  { cat: "lowpower", q: "What is DVFS and why is it the primary runtime power optimization in mobile SoCs?", answer: "DVFS (Dynamic Voltage and Frequency Scaling) adjusts the CPU/GPU operating voltage and clock frequency based on current workload. Dynamic power in CMOS is P = αCV²f. Since lower frequency allows lower voltage (with voltage scaling quadratically), reducing both together dramatically cuts power. Example: halving frequency and reducing voltage from 1.0V to 0.7V cuts dynamic power by roughly 75%. Modern mobile SoCs have dozens of operating performance points (OPPs), and the governor switches between them in milliseconds — full speed for games, minimum for idle. Combined with power gating (completely cutting power to unused blocks) and clock gating (stopping clocks to reduce switching), DVFS forms the core of mobile power management." },
  // HARDWARE ARCHITECTURE
  { cat: "hardware", q: "You're defining the hardware architecture for a new mobile device. Walk through the first steps and key deliverables.", answer: "Step 1: Requirements — Define use cases, performance targets, battery life, form factor constraints. Step 2: System block diagram — The foundational document showing major ICs (SoC, PMIC, memory, connectivity, sensors), interfaces between them (MIPI, SPI, I2C, USB, PCIe), power domains, and data flows. Step 3: Component selection — Evaluate SoCs, memory (LPDDR type/size), PMIC, sensors, and connectivity chips. Consider availability, cost, power, and software support. Step 4: Power architecture — Define all voltage rails, regulators, sequencing, and power budget per use case. Step 5: Schematic design → PCB layout → BOM → Design reviews with cross-functional teams (SW, ME, ID). The block diagram is the communication backbone — everything else flows from it." },
  { cat: "hardware", q: "What is a PMIC and why is it one of the most critical components in a mobile device?", answer: "A Power Management IC integrates multiple voltage regulators (bucks, LDOs, boost), power sequencing logic, battery charging circuitry, reset generation, RTC, and housekeeping functions into one chip. It generates all the different voltage rails the system needs (1.0V core, 1.8V I/O, 3.3V sensors, etc.) from the single battery input. It's critical because: (1) it manages power-up/down sequencing — rails must come up in the correct order or ICs can be damaged, (2) it directly determines system efficiency and battery life, (3) it handles thermal protection and fault conditions, (4) it often controls sleep/wake state transitions. A bad PMIC design means poor battery life, thermal issues, and reliability failures." },
  // NPI & MANUFACTURING
  { cat: "npi", q: "Walk through the proper procedure for bringing up a new prototype PCB for the first time.", answer: "1) Visual inspection: Check for solder bridges, missing/misoriented components, wrong parts under magnification. 2) Check for shorts: Before applying any power, use a multimeter to check resistance between each power rail and ground — shorts here mean assembly defects. 3) Power rails sequentially: Apply power one rail at a time (often via bench supply with current limiting), verifying voltage and current draw matches expectations at each step. 4) Clock verification: Check that crystal oscillators and PLLs are running at correct frequencies with an oscilloscope. 5) Reset verification: Confirm reset signals are in the correct state. 6) Processor boot: Attempt JTAG connection, then try to load minimal firmware. 7) Peripheral bring-up: Test interfaces one at a time (I2C sensors, SPI flash, displays). Document everything — bring-up notes become the production test specification." },
  { cat: "npi", q: "What are EVT, DVT, and PVT? Explain the goals and exit criteria for each.", answer: "EVT (Engineering Validation Test): First functional prototypes. Goal: prove the design works. Focus on core functionality, basic performance. Exit: all critical functions demonstrated, major design risks retired. Hardware changes are expected and normal. DVT (Design Validation Test): Refined design incorporating EVT learnings. Goal: prove it meets specifications. Includes reliability testing (thermal cycling, drop, vibration), regulatory pre-compliance (EMC, SAR), and full performance characterization. Exit: all specs met, design frozen for production. Only minor changes allowed after DVT. PVT (Production Validation Test): Built on the actual production line with production tooling. Goal: prove it can be manufactured at scale. Validates yield, test coverage, manufacturing processes. Exit: acceptable yield rate, all production tests passing, ready for mass production." },
  // ANALOG & MIXED SIGNAL
  { cat: "analog", q: "You're seeing 60Hz noise on an analog sensor reading. Walk through how you'd diagnose and fix it.", answer: "Diagnosis: 60Hz (or 50Hz) is the signature of AC mains coupling. Check the signal path for: (1) Long unshielded wires acting as antennas picking up electromagnetic fields from nearby mains wiring. (2) Ground loops — multiple ground connections creating a loop that picks up magnetic flux from mains transformers. (3) Inadequate power supply rejection in the analog front-end. Fixes: (1) Shorten and shield analog signal traces/wires. (2) Use differential signaling to reject common-mode pickup. (3) Improve grounding — single-point ground for analog section. (4) Add filtering: hardware low-pass filter before the ADC, and/or set ADC integration time to exactly 1/60s (16.67ms) which perfectly rejects 60Hz and all its harmonics. (5) Ensure proper decoupling on the sensor's power supply." },
  // BUCK CONVERTER DEEP DIVE
  { cat: "lowpower", q: "Draw a buck converter in your mind and walk through exactly what happens during the switch-closed and switch-open phases. What are the voltage and current waveforms across each component?", answer: "Switch CLOSED: Vin is applied through the MOSFET to the inductor. Voltage across inductor = Vin−Vout (positive), so inductor current ramps UP linearly (di/dt = (Vin−Vout)/L). Diode is reverse-biased (off). Current flows: Vin → MOSFET → L → C/Load → GND. Switch OPEN: MOSFET turns off. Inductor current can't change instantly, so it forces current through the freewheeling diode. Voltage across inductor = −Vout (negative), so current ramps DOWN (di/dt = −Vout/L). The inductor is now delivering its stored energy to the load. Key waveforms: Inductor current is a triangle wave (ramping up/down around the DC load current). Switch node voltage is a square wave swinging between Vin and −Vdiode. Output voltage is nearly DC with small ripple determined by output cap ESR and capacitance." },
  { cat: "lowpower", q: "You're designing a buck converter. Walk through the key specs you care about for each component: inductor, capacitor, MOSFET, and diode.", answer: "INDUCTOR: (1) Inductance value — sets ripple current magnitude. (2) Saturation current (Isat) — must exceed peak current or inductance collapses. (3) DC resistance (DCR) — causes I²R conduction loss. (4) Self-resonant frequency — must be well above switching frequency. CAPACITOR: (1) Effective capacitance at operating DC bias (ceramics derate severely). (2) Voltage rating with margin. (3) ESR — directly contributes to output voltage ripple. (4) Type — ceramic (low ESR, small) vs electrolytic (bulk energy storage). MOSFET: (1) Rds(on) — conduction loss. (2) Gate charge Qg — switching loss. (3) Vds max — must exceed Vin with margin. (4) Vgs threshold — must be compatible with gate drive voltage. DIODE: (1) Forward voltage drop Vf — power loss during freewheeling. (2) Reverse recovery time — causes losses at turn-off. (3) Current rating. Consider using synchronous rectification (second MOSFET) instead for better efficiency." },
  // I2C DEEP DIVE
  { cat: "embedded", q: "Your boss wants to add 40 more of the same I2C sensor. What specific problems will you run into, and how would you solve them?", answer: "Problem 1 — Address conflicts: With 7-bit addressing (128 total), most sensors only have 1-2 configurable address pins, giving maybe 2-4 unique addresses. Solution: Use I2C multiplexers (e.g., TCA9548A — 8 channels) to create isolated sub-buses, each with its own address space. Problem 2 — Bus capacitance: Each device adds 5-15pF. 40 devices could add 200-600pF, exceeding the 400pF spec limit for standard/fast mode. High capacitance slows rise times, causing communication failures. Solution: Mux into sub-buses (reduces per-bus capacitance), use active bus buffers, or lower the clock speed. Problem 3 — Pull-up current sourcing: Pull-up resistors must charge the bus capacitance fast enough. More capacitance needs stronger pull-ups (lower resistance), but devices have a maximum sink current (~3mA). Solution: Active pull-ups, bus buffers, or again — mux into sub-buses with appropriate pull-ups per segment." },
  { cat: "embedded", q: "Explain what happens on an I2C bus when the pull-up resistor value is too high vs too low. What's the typical range?", answer: "Too high (e.g., 47kΩ): The pull-up current is weak (I=VDD/R), so charging the bus capacitance is slow. Rise times become too long — at higher speeds or with more capacitance, the signal may not reach a valid logic high before the next clock edge, causing NACK errors or data corruption. Too low (e.g., 470Ω): When a device pulls SDA/SCL low, excessive current flows through the pull-up (e.g., 3.3V/470Ω ≈ 7mA). I2C devices have a max sink current spec (typically 3mA standard, 20mA fast-mode-plus). If pull-up current exceeds this, the device can't pull the line low enough to register as a valid '0' — communication fails. Typical values: 2.2kΩ–4.7kΩ for 3.3V fast-mode with moderate capacitance. Calculate based on: rise time requirement, bus capacitance, and device sink current limits." },
  // TRANSMISSION LINES
  { cat: "pcb", q: "What are transmission lines on a PCB and why do they matter? What is signal ringing?", answer: "A transmission line is any conductor long enough relative to the signal wavelength that electromagnetic wave propagation effects matter — typically when trace length > λ/6, or equivalently when propagation delay > ~1/6 of the signal rise time. On PCBs with fast edges (sub-nanosecond), traces as short as 1-2cm become transmission lines. They have a characteristic impedance Z₀ determined by trace geometry and dielectric properties. If Z₀ doesn't match the source/load impedance, signal energy reflects at boundaries. These reflections bounce back and forth, creating ringing — a damped oscillation of overshoots and undershoots on the signal. Ringing causes false clock edges, setup/hold violations, and EMI. Fix: controlled impedance design and proper termination." },
  { cat: "pcb", q: "Explain the difference between microstrip and stripline. When would you use each?", answer: "Microstrip: Trace on an outer PCB layer with a single reference plane below. The EM field propagates partly through the dielectric and partly through air (mixed dielectric). Advantages: accessible for probing/debug, easier component placement. Disadvantages: exposed to EMI, radiates more, less consistent impedance. Stripline: Trace on an inner layer sandwiched between two reference planes. Fully enclosed in dielectric. Advantages: excellent shielding (very low radiation), consistent impedance, better for sensitive/high-speed signals. Disadvantages: harder to probe, slightly higher loss. Use microstrip for: general signals, component-dense areas, debug-friendly prototypes. Use stripline for: high-speed clocks, RF traces, sensitive analog signals, and designs requiring strict EMC compliance." },
  { cat: "pcb", q: "If you thin down a PCB stackup (bringing reference planes closer to signal layers), what happens to trace impedance? What do you do to the traces to compensate?", answer: "Impedance decreases. Bringing the reference plane closer increases capacitive coupling per unit length (C increases), and Z₀ = √(L/C), so more capacitance means lower impedance. To restore the target impedance (e.g., 50Ω single-ended or 100Ω differential), you narrow the traces — this reduces capacitance and increases inductance per unit length. For differential pairs specifically, you may also need to adjust the pair spacing (tighter spacing lowers differential impedance). This is a major design consideration for thin mobile PCBs — the fab house needs tighter manufacturing tolerances for narrower traces, which increases cost and yield risk." },
  // EMC
  { cat: "pcb", q: "What are the key techniques for improving EMC performance in a PCB design?", answer: "1) Solid reference planes — unbroken ground planes under signal layers minimize current loop areas (the #1 EMC rule). 2) Minimize loop areas in all current paths — route signals adjacent to their return plane, avoid slots in ground planes. 3) Filter all I/O lines at board boundaries with ferrite beads + capacitor filters. 4) Shield sensitive circuits with metal shield cans. 5) Controlled impedance and proper termination for high-speed signals (prevents ringing which radiates). 6) Route clocks on inner stripline layers, keep traces short. 7) Decoupling capacitors close to every IC power pin. 8) Isolate noisy circuits (switching regulators, digital) from sensitive ones (analog, RF) with physical separation and separate ground pour regions connected at a single point. 9) Use spread-spectrum clocking to reduce peak EMI energy at harmonics." },
  // BATTERIES & CHARGING
  { cat: "lowpower", q: "What happens when you overcharge a lithium-ion battery? Go beyond 'it gets hot' — explain the electrochemistry.", answer: "Above ~4.25V per cell, several dangerous mechanisms activate: (1) Lithium plating — metallic lithium deposits on the anode surface instead of intercalating between graphite layers. These deposits are irreversible and form dendrites that can grow through the separator, causing an internal short circuit. (2) Electrolyte oxidation — the organic electrolyte decomposes at the cathode surface, generating gas (CO₂, CO) that swells the pouch cell and increases internal pressure. (3) Cathode decomposition — the metal oxide cathode becomes thermally unstable and releases oxygen, which reacts exothermically with the electrolyte. (4) Thermal runaway — these exothermic reactions self-accelerate: more heat → faster decomposition → more heat. Temperature can exceed 500°C, leading to fire or explosion. This is why protection circuits with overvoltage cutoff, charge management ICs, and battery management systems (BMS) are mandatory." },
  // FPGA vs MCU
  { cat: "hardware", q: "Explain the fundamental difference between an FPGA and a microcontroller. When would you recommend an FPGA over an MCU?", answer: "An MCU executes software instructions sequentially on a fixed hardware architecture (ALU, registers, buses). Even with interrupts and DMA, it's fundamentally serial — one instruction at a time per core. An FPGA (Field Programmable Gate Array) is a fabric of configurable logic blocks, flip-flops, and routing. You describe the hardware in HDL (Verilog/VHDL) and the FPGA physically implements that circuit. Everything executes in true hardware parallelism — thousands of operations simultaneously. Recommend FPGA when: (1) You need massive parallelism (image processing, DSP pipelines). (2) Deterministic nanosecond-level timing (motor control, high-speed data acquisition). (3) Custom interfaces not available as MCU peripherals. (4) Hardware-level latency requirements. Recommend MCU when: (1) General-purpose control logic. (2) Complex algorithms with branching. (3) Networking/connectivity stacks. (4) Cost sensitivity — MCUs are much cheaper. (5) Development speed — C code is faster to write than HDL." },
  // VOLTAGE REGULATOR vs BUCK
  { cat: "lowpower", q: "What are the pros and cons of an LDO vs a buck converter? Discuss efficiency, noise, PSRR, and when you'd use each.", answer: "LDO Pros: Very low output noise (µV range) — critical for analog/RF circuits. High PSRR (Power Supply Rejection Ratio) — attenuates input supply noise by 40-80dB at low frequencies. Simple design (3 components). No switching noise or EMI. Fast transient response. Small PCB area. LDO Cons: Efficiency = Vout/Vin — terrible with large voltage drops. All excess power dissipated as heat: P = (Vin−Vout)×Iload. Buck Pros: High efficiency (80-95%) regardless of conversion ratio. Much less heat. Buck Cons: Switching noise on output (requires careful filtering), EMI generation, more complex design (inductor, MOSFET, control loop), larger PCB area. Real-world mobile design: Use buck converters for main power rails (core, memory, I/O) where current is high and efficiency matters. Use LDOs to post-regulate buck outputs for noise-sensitive analog/RF rails. The PSRR of the LDO filters out the buck's switching ripple." },
  // RC FILTER
  { cat: "analog", q: "Explain how to design a simple RC low-pass filter. What's the formula for cutoff frequency, and what are the practical tradeoffs?", answer: "An RC low-pass filter uses a series resistor feeding into a capacitor to ground. The output is taken across the capacitor. Cutoff frequency: fc = 1/(2πRC). Below fc, signals pass with minimal attenuation. Above fc, signals are attenuated at -20dB/decade (first-order). At fc, output is -3dB (70.7% of input). Tradeoffs: Larger R provides better filtering but increases output impedance and thermal noise. Larger C gives lower cutoff but may be physically larger and has leakage. For anti-aliasing before an ADC sampling at fs, set fc well below fs/2 (Nyquist frequency). In practice, a single-pole RC filter has gentle rolloff — for steep filtering, cascaded stages or active filters (Butterworth, Bessel, Chebyshev) are used. Component tolerance matters: 5% resistors and 10% capacitors mean your actual fc varies." },
  // REACTANCE
  { cat: "analog", q: "What is reactance? Explain the difference between capacitive and inductive reactance and how frequency affects each.", answer: "Reactance is the opposition to AC current flow by energy-storing components (capacitors and inductors), as opposed to resistance which dissipates energy as heat. It's measured in ohms but represents energy storage/release rather than loss. Capacitive reactance: Xc = 1/(2πfC). Decreases with frequency — capacitors are open circuits at DC and approach short circuits at high frequencies. Inductive reactance: XL = 2πfL. Increases with frequency — inductors are short circuits at DC and approach open circuits at high frequencies. Together, impedance Z = R + jX where X = XL − Xc. At resonance (XL = Xc), they cancel and the circuit becomes purely resistive. This is the basis of LC filters, tuned circuits, and impedance matching networks. Understanding reactance is fundamental to filter design, power supply decoupling, and signal integrity." },
  // DIODES & RECTIFIERS
  { cat: "analog", q: "Explain the forward voltage drop of a silicon diode and how it compares to Schottky diodes, germanium diodes, and LEDs.", answer: "A silicon PN junction diode has a forward voltage drop of ~0.6–0.7V, determined by the built-in potential of the p-n junction. Schottky diodes use a metal-semiconductor junction with a lower barrier, giving ~0.2–0.3V forward drop — ideal for low-loss rectification and protection circuits. Germanium diodes drop ~0.3V but are rarely used in modern designs. LEDs vary by material/wavelength: red ~1.8V, green ~2.2V, blue/white ~3.3V. The forward voltage is not a design choice — it's a physical property of the semiconductor junction. In power circuits, every 0.1V of forward drop multiplied by the load current equals wasted power as heat." },
  { cat: "analog", q: "What is a rectifier circuit and what are the key differences between half-wave and full-wave rectification?", answer: "A rectifier converts AC to DC using diodes. Half-wave: single diode passes only positive half-cycles, blocking negatives — simple but wastes 50% of the input energy, high ripple, and poor transformer utilization. Full-wave bridge: four diodes arranged so both positive and negative half-cycles produce positive output — doubled output frequency (easier to filter), better efficiency, and full transformer utilization. The tradeoff is two diode drops in the current path instead of one. After rectification, a smoothing capacitor reduces the ripple voltage: larger capacitance and higher load resistance give smoother DC. Output ripple ≈ I/(f×C) where f is the ripple frequency." },
  { cat: "analog", q: "Explain Zener diode voltage regulation. What are the advantages and limitations compared to other voltage references?", answer: "A Zener diode operated in reverse breakdown maintains a nearly constant voltage across a range of currents, providing a simple voltage reference. The circuit: series resistor from higher voltage supply, Zener to ground, output taken across the Zener. The resistor drops the excess voltage, and the Zener clamps the output. Advantages: simplicity (two components), low cost, wide voltage range availability (2.4V to 200V+). Limitations: temperature drift (especially below 5V where Zener mechanism dominates vs avalanche above 5V), moderate noise, regulation accuracy depends on load current variation. For precision work, bandgap references (1.2V typical) offer better temperature stability and lower noise, but at higher cost and complexity." },
  // CURRENT SENSING
  { cat: "analog", q: "Compare high-side and low-side current sensing. When would you use each approach?", answer: "High-side sensing: sense resistor between power supply and load. Pros: maintains load ground reference (important for grounded loads), can detect short-to-ground faults, doesn't disrupt ground path. Cons: high common-mode voltage at sense amp inputs — requires specialized high-side current sense amplifiers or instrumentation amps with good CMRR. Low-side sensing: sense resistor between load and ground. Pros: ground-referenced measurement (simple op-amp can measure), lower cost, easier signal conditioning. Cons: lifts load ground by Vsense = I×Rsense, cannot detect ground faults, may disrupt ground-sensitive circuits. Use high-side for: automotive (loads referenced to chassis ground), motor drives, battery current monitoring. Use low-side for: LED drivers, simple current limiting, applications where a few mV of ground shift is acceptable." },
  // BATTERY MANAGEMENT
  { cat: "lowpower", q: "Describe the CC/CV lithium-ion charging process in detail. Why is each phase necessary?", answer: "Phase 1 — Constant Current (CC): Charger supplies fixed current (typically 0.5C to 1C). Cell voltage rises from ~3.0V toward 4.2V. This delivers bulk charge efficiently — about 70-80% of total capacity. Current is limited to prevent excessive heat and lithium plating at low states of charge. Phase 2 — Constant Voltage (CV): At 4.2V, charger holds voltage constant. Current tapers naturally as the electrochemical potential difference between charger and cell diminishes. This phase completes the remaining 20-30% of charge more gently. Termination: when current drops below C/10 or C/20. Why both phases: CC alone would overshoot 4.2V (causing plating and decomposition). CV alone starting from empty would draw dangerously high initial current. The combination balances charging speed with safety. Pre-conditioning phase may also apply trickle current to deeply discharged cells (<3.0V) before entering full CC mode." },
  { cat: "lowpower", q: "What does a Battery Management System (BMS) do and why is it essential for multi-cell lithium-ion packs?", answer: "A BMS performs six critical functions: (1) Cell voltage monitoring — continuously checks each cell stays within safe limits (typically 2.5V–4.25V). (2) Cell balancing — equalizes charge across cells during charging, since manufacturing variations cause cells to drift apart over time. Passive balancing bleeds excess charge; active balancing transfers energy between cells. (3) Temperature monitoring — sensors on the pack activate protection if temperature exceeds safe limits (~60°C charge, ~80°C discharge). (4) Charge/discharge control — MOSFETs in the current path can disconnect the pack if any limit is exceeded. (5) SOC estimation — uses voltage, current integration (coulomb counting), and algorithms to estimate remaining capacity. (6) Fault detection — monitors for short circuits, open cells, communication failures. Without a BMS, cell imbalance compounds over cycles — the weakest cell gets overcharged and over-discharged, degrading rapidly and creating thermal runaway risk." },
  // PCB MANUFACTURING
  { cat: "npi", q: "Describe the complete PCB fabrication process from bare material to finished board.", answer: "PCB fabrication follows a multi-step process: (1) Board cutting — cut laminate material (typically FR-4) to panel size. (2) Drilling — CNC drill creates through-holes and vias. (3) Plated Through Hole (PTH) — electroless copper plating to make hole walls conductive. (4) Dry film resist — photosensitive film applied, exposed with circuit pattern, developed. (5) Etching — unwanted copper removed chemically, leaving circuit traces. (6) Automated Optical Inspection (AOI) — verifies trace patterns. (7) Brown oxide & lay-up — surface treatment and layer alignment for multilayer boards. (8) Lamination — layers pressed together under heat and pressure. (9) Solder mask — insulating coating applied, exposing only pads. (10) Silkscreen legend — component reference designators printed. (11) Surface finish — ENIG, HASL, or OSP applied to exposed pads. (12) Electrical test — continuity and isolation testing. (13) Profiling — boards cut to final shape." },
  { cat: "npi", q: "What are the most common PCB failure modes and how do you design to prevent them?", answer: "Major failure modes: (1) Solder joint failures — cracking from thermal cycling, cold joints from poor reflow profiles, tin whiskers on lead-free assemblies. Prevention: proper reflow profiles, adequate pad design, conformal coating. (2) Trace/via breakage — from thermal stress, excessive current, or mechanical flex. Prevention: adequate trace width for current, proper via design, avoid vias in high-stress areas under BGA. (3) Delamination — moisture trapped in laminate expands during reflow. Prevention: proper baking before assembly, appropriate Tg material selection. (4) Component failures — from ESD, thermal stress, or infant mortality. Prevention: proper handling procedures, adequate derating, burn-in testing. (5) Copper migration/dendrites — electrochemical migration between traces under humidity. Prevention: adequate spacing, conformal coating, proper surface finish. Good design, material selection, and manufacturing process control are the primary prevention strategies." },
];

export default function App() {
  const [screen, setScreen] = useState(SCREEN.HOME);
  const [selectedCats, setSelectedCats] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [timerActive, setTimerActive] = useState(false);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [noteTopic, setNoteTopic] = useState(null);
  // Flashcard state
  const [flashCards, setFlashCards] = useState([]);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashRevealed, setFlashRevealed] = useState(false);
  const [flashNote, setFlashNote] = useState("");
  const [flashResults, setFlashResults] = useState([]); // {q, userNote, answer, rating}
  const [flashExpanded, setFlashExpanded] = useState({}); // {index: bool}
  const timerRef = useRef(null);
  const textareaRef = useRef(null);

  // Timer
  useEffect(() => {
    if (!timerEnabled) return;
    if (timerActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    }
    if (timerActive && timeLeft === 0 && !confirmed) {
      handleConfirm(true);
    }
    return () => clearTimeout(timerRef.current);
  }, [timerActive, timeLeft, confirmed, timerEnabled]);

  const startQuiz = useCallback((cats) => {
    const pool = QUESTIONS.filter(q => cats.includes(q.cat));
    const shuffled = shuffle(pool).slice(0, Math.min(20, pool.length));
    setQuestions(shuffled);
    setQi(0);
    setSelected(null);
    setConfirmed(false);
    setScore(0);
    setAnswers([]);
    setStreak(0);
    setMaxStreak(0);
    setTimeLeft(45);
    setTimerActive(timerEnabled);
    setScreen(SCREEN.QUIZ);
  }, [timerEnabled]);

  const handleConfirm = useCallback((timeout = false) => {
    setConfirmed(true);
    setTimerActive(false);
    const correct = selected === questions[qi].ans;
    const timedOut = timeout || selected === null;
    if (correct && !timedOut) {
      setScore(s => s + 1);
      setStreak(s => {
        const ns = s + 1;
        setMaxStreak(m => Math.max(m, ns));
        return ns;
      });
    } else {
      setStreak(0);
    }
    setAnswers(a => [...a, { qi, selected: timedOut ? -1 : selected, correct: correct && !timedOut }]);
  }, [selected, questions, qi]);

  const nextQuestion = useCallback(() => {
    if (qi + 1 >= questions.length) {
      setScreen(SCREEN.RESULT);
    } else {
      setQi(qi + 1);
      setSelected(null);
      setConfirmed(false);
      setTimeLeft(45);
      setTimerActive(timerEnabled);
    }
  }, [qi, questions, timerEnabled]);

  const toggleCat = (cat) => {
    setSelectedCats(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  };

  const startFlashcards = useCallback((cats) => {
    const pool = FLASHCARDS.filter(f => cats.includes(f.cat));
    const shuffled = shuffle(pool).slice(0, Math.min(15, pool.length));
    setFlashCards(shuffled);
    setFlashIdx(0);
    setFlashRevealed(false);
    setFlashNote("");
    setFlashResults([]);
    setFlashExpanded({});
    setScreen(SCREEN.FLASHCARD);
  }, []);

  const font = "'JetBrains Mono', 'Fira Code', 'SF Mono', monospace";
  const bg = "#0A0A0F";
  const surface = "#12121A";
  const border = "#1E1E2E";

  // Home Screen
  if (screen === SCREEN.HOME) {
    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 13, letterSpacing: 4, color: "#666", marginBottom: 8, textTransform: "uppercase" }}>Interview Prep</div>
            <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, background: "linear-gradient(135deg, #E8FF47, #47FFC2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              EE Hardware Quiz
            </h1>
            <p style={{ fontSize: 13, color: "#888", marginTop: 8, lineHeight: 1.6 }}>
              Embedded · PCB · Low Power · Architecture · Analog · NPI
            </p>
          </div>

          <div style={{ fontSize: 12, color: "#666", marginBottom: 12, letterSpacing: 2, textTransform: "uppercase" }}>Select Topics</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 32 }}>
            {Object.entries(CATEGORIES).map(([key, cat]) => {
              const active = selectedCats.includes(key);
              const count = QUESTIONS.filter(q => q.cat === key).length;
              return (
                <button
                  key={key}
                  onClick={() => toggleCat(key)}
                  style={{
                    background: active ? `${cat.color}11` : surface,
                    border: `1px solid ${active ? cat.color + "44" : border}`,
                    borderRadius: 8,
                    padding: "14px 12px",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s",
                    position: "relative",
                    overflow: "hidden"
                  }}
                >
                  {active && <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: cat.color }} />}
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{cat.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: active ? cat.color : "#C0C0CC", fontFamily: font }}>{cat.name}</div>
                  <div style={{ fontSize: 10, color: "#555", fontFamily: font, marginTop: 2 }}>{count} questions</div>
                </button>
              );
            })}
          </div>

          {/* Timer toggle */}
          <button
            onClick={() => setTimerEnabled(e => !e)}
            style={{
              width: "100%",
              padding: "10px 14px",
              background: timerEnabled ? "#FF6B4711" : surface,
              border: `1px solid ${timerEnabled ? "#FF6B4744" : border}`,
              borderRadius: 8,
              fontFamily: font,
              fontSize: 11,
              color: timerEnabled ? "#FF6B47" : "#666",
              cursor: "pointer",
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transition: "all 0.2s"
            }}
          >
            <span>⏱ 45s Timer Per Question</span>
            <span style={{
              display: "inline-block",
              width: 36, height: 20,
              borderRadius: 10,
              background: timerEnabled ? "#FF6B47" : "#333",
              position: "relative",
              transition: "background 0.2s"
            }}>
              <span style={{
                position: "absolute",
                top: 2, left: timerEnabled ? 18 : 2,
                width: 16, height: 16,
                borderRadius: 8,
                background: "#fff",
                transition: "left 0.2s"
              }} />
            </span>
          </button>

          <button
            onClick={() => selectedCats.length > 0 && startQuiz(selectedCats)}
            disabled={selectedCats.length === 0}
            style={{
              width: "100%",
              padding: "14px",
              background: selectedCats.length > 0 ? "linear-gradient(135deg, #E8FF47, #47FFC2)" : "#1a1a24",
              color: selectedCats.length > 0 ? "#0A0A0F" : "#444",
              border: "none",
              borderRadius: 8,
              fontFamily: font,
              fontSize: 13,
              fontWeight: 700,
              cursor: selectedCats.length > 0 ? "pointer" : "not-allowed",
              letterSpacing: 2,
              textTransform: "uppercase",
              transition: "all 0.2s"
            }}
          >
            Start Quiz → {selectedCats.length > 0 && `${Math.min(20, QUESTIONS.filter(q => selectedCats.includes(q.cat)).length)} questions`}
          </button>

          <button
            onClick={() => selectedCats.length > 0 && startFlashcards(selectedCats)}
            disabled={selectedCats.length === 0}
            style={{
              width: "100%",
              padding: "14px",
              marginTop: 8,
              background: selectedCats.length > 0 ? "#1E1E2E" : "#1a1a24",
              color: selectedCats.length > 0 ? "#C0C0CC" : "#444",
              border: selectedCats.length > 0 ? "1px solid #47B8FF44" : "1px solid #1a1a24",
              borderRadius: 8,
              fontFamily: font,
              fontSize: 12,
              fontWeight: 700,
              cursor: selectedCats.length > 0 ? "pointer" : "not-allowed",
              letterSpacing: 1,
              transition: "all 0.2s"
            }}
          >
            🗣️ Interview Flashcards → {selectedCats.length > 0 && `${Math.min(15, FLASHCARDS.filter(f => selectedCats.includes(f.cat)).length)} open-ended`}
          </button>

          <button
            onClick={() => { setSelectedCats(Object.keys(CATEGORIES)); }}
            style={{ width: "100%", padding: 10, background: "transparent", color: "#555", border: `1px solid ${border}`, borderRadius: 8, fontFamily: font, fontSize: 11, cursor: "pointer", marginTop: 8 }}
          >
            Select All
          </button>

          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button
              onClick={() => setScreen(SCREEN.NOTES)}
              style={{ flex: 1, padding: 12, background: surface, color: "#C0C0CC", border: `1px solid ${border}`, borderRadius: 8, fontFamily: font, fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
            >
              📖 Study Notes
            </button>
            <button
              onClick={() => setScreen(SCREEN.RESOURCES)}
              style={{ flex: 1, padding: 12, background: surface, color: "#C0C0CC", border: `1px solid ${border}`, borderRadius: 8, fontFamily: font, fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
            >
              🔗 Resources
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Quiz Screen
  if (screen === SCREEN.QUIZ) {
    const q = questions[qi];
    const cat = CATEGORIES[q.cat];
    const pct = ((qi) / questions.length) * 100;
    const timerPct = (timeLeft / 45) * 100;
    const timerColor = timeLeft > 15 ? "#47FFC2" : timeLeft > 5 ? "#FFD447" : "#FF4747";

    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          {/* Back to Menu */}
          <button
            onClick={() => { setScreen(SCREEN.HOME); setSelectedCats([]); }}
            style={{
              background: "none", border: "none", color: "#666", fontFamily: font,
              fontSize: 11, cursor: "pointer", padding: "4px 0", marginBottom: 8,
              display: "flex", alignItems: "center", gap: 4, transition: "color 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#E0E0E8"}
            onMouseLeave={e => e.currentTarget.style.color = "#666"}
          >
            ← Main Menu
          </button>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#666" }}>
              <span style={{ color: cat.color }}>{cat.icon} {cat.name}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {streak >= 2 && <span style={{ fontSize: 11, color: "#E8FF47" }}>🔥 {streak}</span>}
              <span style={{ fontSize: 12, color: "#888", fontWeight: 600 }}>{qi + 1}/{questions.length}</span>
            </div>
          </div>

          {/* Progress */}
          <div style={{ height: 2, background: border, borderRadius: 1, marginBottom: 8 }}>
            <div style={{ height: "100%", background: "linear-gradient(90deg, #E8FF47, #47FFC2)", borderRadius: 1, width: `${pct}%`, transition: "width 0.3s" }} />
          </div>

          {/* Timer */}
          {timerEnabled && (
            <div style={{ height: 2, background: border, borderRadius: 1, marginBottom: 24 }}>
              <div style={{ height: "100%", background: timerColor, borderRadius: 1, width: `${timerPct}%`, transition: "width 1s linear" }} />
            </div>
          )}
          {!timerEnabled && <div style={{ marginBottom: 16 }} />}

          {/* Question */}
          <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 10, padding: "20px 16px", marginBottom: 16 }}>
            <div style={{ fontSize: 14, lineHeight: 1.7, color: "#D0D0DA", fontWeight: 400 }}>{q.q}</div>
          </div>

          {/* Options */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
            {q.opts.map((opt, i) => {
              let bg2 = surface;
              let borderC = border;
              let textC = "#B0B0BC";

              if (confirmed) {
                if (i === q.ans) { bg2 = "#47FFC215"; borderC = "#47FFC2"; textC = "#47FFC2"; }
                else if (i === selected && i !== q.ans) { bg2 = "#FF474715"; borderC = "#FF4747"; textC = "#FF4747"; }
              } else if (i === selected) {
                bg2 = `${cat.color}11`; borderC = cat.color + "66"; textC = cat.color;
              }

              return (
                <button
                  key={i}
                  onClick={() => !confirmed && setSelected(i)}
                  style={{
                    background: bg2,
                    border: `1px solid ${borderC}`,
                    borderRadius: 8,
                    padding: "12px 14px",
                    cursor: confirmed ? "default" : "pointer",
                    textAlign: "left",
                    fontFamily: font,
                    fontSize: 12,
                    color: textC,
                    lineHeight: 1.6,
                    transition: "all 0.15s",
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start"
                  }}
                >
                  <span style={{
                    minWidth: 22, height: 22, borderRadius: 4,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, fontWeight: 700,
                    background: i === selected && !confirmed ? cat.color + "22" : "transparent",
                    border: `1px solid ${i === selected ? (confirmed ? borderC : cat.color) : "#333"}`,
                    color: confirmed && i === q.ans ? "#47FFC2" : confirmed && i === selected ? "#FF4747" : i === selected ? cat.color : "#555"
                  }}>
                    {confirmed && i === q.ans ? "✓" : confirmed && i === selected && i !== q.ans ? "✗" : String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {confirmed && (
            <div style={{
              background: "#0D1117",
              border: `1px solid ${answers[answers.length - 1]?.correct ? "#47FFC233" : "#FF474733"}`,
              borderRadius: 8,
              padding: "14px 16px",
              marginBottom: 16,
              animation: "fadeIn 0.3s ease"
            }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: answers[answers.length - 1]?.correct ? "#47FFC2" : "#FF4747", marginBottom: 8, letterSpacing: 1, textTransform: "uppercase" }}>
                {answers[answers.length - 1]?.correct ? "✓ Correct" : selected === null ? "⏱ Time's up" : "✗ Incorrect"}
              </div>
              <div style={{ fontSize: 12, color: "#999", lineHeight: 1.7 }}>{q.explain}</div>
            </div>
          )}

          {/* Action */}
          {!confirmed ? (
            <button
              onClick={() => handleConfirm()}
              disabled={selected === null}
              style={{
                width: "100%", padding: 13,
                background: selected !== null ? cat.color : "#1a1a24",
                color: selected !== null ? "#0A0A0F" : "#444",
                border: "none", borderRadius: 8, fontFamily: font, fontSize: 12,
                fontWeight: 700, cursor: selected !== null ? "pointer" : "not-allowed",
                letterSpacing: 1, textTransform: "uppercase"
              }}
            >
              Confirm Answer
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              style={{
                width: "100%", padding: 13,
                background: "linear-gradient(135deg, #E8FF47, #47FFC2)",
                color: "#0A0A0F",
                border: "none", borderRadius: 8, fontFamily: font, fontSize: 12,
                fontWeight: 700, cursor: "pointer",
                letterSpacing: 1, textTransform: "uppercase"
              }}
            >
              {qi + 1 >= questions.length ? "See Results" : "Next Question →"}
            </button>
          )}
        </div>
        <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      </div>
    );
  }

  // Results
  if (screen === SCREEN.RESULT) {
    const pct = Math.round((score / questions.length) * 100);
    const catScores = {};
    answers.forEach((a, i) => {
      const cat = questions[i].cat;
      if (!catScores[cat]) catScores[cat] = { correct: 0, total: 0 };
      catScores[cat].total++;
      if (a.correct) catScores[cat].correct++;
    });

    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, fontWeight: 700, background: pct >= 70 ? "linear-gradient(135deg, #E8FF47, #47FFC2)" : "linear-gradient(135deg, #FF6B47, #FFD447)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              {pct}%
            </div>
            <div style={{ fontSize: 14, color: "#888", marginTop: 4 }}>{score} / {questions.length} correct</div>
            {maxStreak >= 3 && <div style={{ fontSize: 12, color: "#E8FF47", marginTop: 8 }}>🔥 Best streak: {maxStreak}</div>}
          </div>

          {/* Category breakdown */}
          <div style={{ fontSize: 11, color: "#666", marginBottom: 10, letterSpacing: 2, textTransform: "uppercase" }}>By Category</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 28 }}>
            {Object.entries(catScores).map(([key, val]) => {
              const c = CATEGORIES[key];
              const p = Math.round((val.correct / val.total) * 100);
              return (
                <div key={key} style={{ background: surface, border: `1px solid ${border}`, borderRadius: 6, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 12, color: c.color }}>{c.icon} {c.name}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: p >= 70 ? "#47FFC2" : p >= 40 ? "#FFD447" : "#FF4747" }}>{val.correct}/{val.total}</div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <button
            onClick={() => setScreen(SCREEN.REVIEW)}
            style={{
              width: "100%", padding: 13, background: surface, color: "#C0C0CC",
              border: `1px solid ${border}`, borderRadius: 8, fontFamily: font, fontSize: 12,
              fontWeight: 600, cursor: "pointer", marginBottom: 8, letterSpacing: 1
            }}
          >
            Review Answers
          </button>
          <button
            onClick={() => { setScreen(SCREEN.HOME); setSelectedCats([]); }}
            style={{
              width: "100%", padding: 13,
              background: "linear-gradient(135deg, #E8FF47, #47FFC2)",
              color: "#0A0A0F",
              border: "none", borderRadius: 8, fontFamily: font, fontSize: 12,
              fontWeight: 700, cursor: "pointer", letterSpacing: 1, textTransform: "uppercase"
            }}
          >
            New Quiz
          </button>
        </div>
      </div>
    );
  }

  // Review
  if (screen === SCREEN.REVIEW) {
    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <button onClick={() => setScreen(SCREEN.RESULT)} style={{ background: "none", border: "none", color: "#666", fontFamily: font, fontSize: 12, cursor: "pointer", marginBottom: 20, padding: 0 }}>
            ← Back to results
          </button>
          {questions.map((q, i) => {
            const a = answers[i];
            const cat = CATEGORIES[q.cat];
            return (
              <div key={i} style={{ background: surface, border: `1px solid ${a.correct ? "#47FFC222" : "#FF474722"}`, borderRadius: 8, padding: "16px", marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 10, color: cat.color }}>{cat.icon} {cat.name}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: a.correct ? "#47FFC2" : "#FF4747" }}>{a.correct ? "CORRECT" : a.selected === -1 ? "TIMED OUT" : "WRONG"}</span>
                </div>
                <div style={{ fontSize: 12, color: "#C0C0CC", lineHeight: 1.6, marginBottom: 10 }}>{q.q}</div>
                <div style={{ fontSize: 11, color: "#47FFC2", marginBottom: 4 }}>✓ {q.opts[q.ans]}</div>
                {!a.correct && a.selected >= 0 && <div style={{ fontSize: 11, color: "#FF4747", marginBottom: 4 }}>✗ Your answer: {q.opts[a.selected]}</div>}
                <div style={{ fontSize: 11, color: "#666", lineHeight: 1.6, marginTop: 8, borderTop: `1px solid ${border}`, paddingTop: 8 }}>{q.explain}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Notes List Screen
  if (screen === SCREEN.NOTES) {
    const grouped = {};
    STUDY_NOTES.forEach(n => {
      if (!grouped[n.category]) grouped[n.category] = [];
      grouped[n.category].push(n);
    });
    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <button onClick={() => setScreen(SCREEN.HOME)} style={{ background: "none", border: "none", color: "#666", fontFamily: font, fontSize: 12, cursor: "pointer", marginBottom: 20, padding: 0 }}>
            ← Back to home
          </button>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 4px 0", background: "linear-gradient(135deg, #E8FF47, #47FFC2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            📖 Study Notes
          </h2>
          <p style={{ fontSize: 12, color: "#666", margin: "0 0 24px 0" }}>Review concepts and diagrams before taking quizzes</p>

          {Object.entries(grouped).map(([cat, notes]) => (
            <div key={cat} style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: notes[0].color, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>
                {notes[0].icon} {cat}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {notes.map(note => (
                  <button
                    key={note.id}
                    onClick={() => { setNoteTopic(note); setScreen(SCREEN.NOTES_DETAIL); }}
                    style={{
                      background: surface, border: `1px solid ${border}`, borderRadius: 8,
                      padding: "12px 14px", cursor: "pointer", textAlign: "left",
                      fontFamily: font, transition: "all 0.2s",
                      display: "flex", alignItems: "center", justifyContent: "space-between"
                    }}
                  >
                    <span style={{ fontSize: 12, color: "#C0C0CC" }}>{note.title}</span>
                    <span style={{ fontSize: 11, color: "#444" }}>→</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Notes Detail Screen with diagrams
  if (screen === SCREEN.NOTES_DETAIL && noteTopic) {
    const n = noteTopic;

    // Animated NMOS Diagram
    const NmosDiagram = () => {
      const [gateOn, setGateOn] = useState(false);
      const [tick, setTick] = useState(0);
      useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 60);
        return () => clearInterval(id);
      }, []);

      const electrons = [];
      if (gateOn) {
        // Channel electrons moving source → drain
        for (let i = 0; i < 8; i++) {
          const phase = ((tick * 2.5 + i * 45) % 360);
          const x = 200 + (phase / 360) * 160;
          const y = 133 + Math.sin(phase * 0.1) * 3;
          electrons.push({ x, y, key: `ch${i}` });
        }
        // Source lead electrons flowing down into source
        for (let i = 0; i < 3; i++) {
          const phase = ((tick * 2.5 + i * 90) % 270);
          const y = 40 + (phase / 270) * 80;
          electrons.push({ x: 140 + Math.sin(phase * 0.05) * 2, y, key: `sl${i}` });
        }
        // Drain lead electrons flowing up out of drain
        for (let i = 0; i < 3; i++) {
          const phase = ((tick * 2.5 + i * 90) % 270);
          const y = 120 - (phase / 270) * 80;
          electrons.push({ x: 420 + Math.sin(phase * 0.05) * 2, y, key: `dl${i}` });
        }
      }
      // Substrate holes (always present, jiggle randomly)
      const holes = [];
      for (let i = 0; i < 6; i++) {
        const bx = 100 + i * 80;
        const by = 195 + Math.sin(tick * 0.08 + i * 2) * 6;
        holes.push({ x: bx, y: by, key: `h${i}` });
      }

      return (
        <div>
          <svg viewBox="0 0 580 310" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
            {/* Substrate */}
            <rect x="40" y="155" width="500" height="110" rx="6" fill="#2a1a1a" stroke="#FF6B47" strokeWidth="1.5" strokeDasharray="4 2"/>
            <text x="290" y="248" textAnchor="middle" fill="#FF6B47" fontSize="12" fontFamily="monospace">P-type Substrate (Body)</text>
            {/* Substrate holes */}
            {holes.map(h => (
              <g key={h.key}>
                <circle cx={h.x} cy={h.y} r="5" fill="none" stroke="#FF47A488" strokeWidth="1.5"/>
                <text x={h.x} y={h.y + 4} textAnchor="middle" fill="#FF47A488" fontSize="8" fontFamily="monospace">+</text>
              </g>
            ))}
            {/* N+ regions */}
            <rect x="80" y="125" width="120" height="55" rx="4" fill="#1a2a1a" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="140" y="157" textAnchor="middle" fill="#47FFC2" fontSize="11" fontFamily="monospace" fontWeight="bold">N+ Source</text>
            <rect x="360" y="125" width="120" height="55" rx="4" fill="#1a2a1a" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="420" y="157" textAnchor="middle" fill="#47FFC2" fontSize="11" fontFamily="monospace" fontWeight="bold">N+ Drain</text>
            {/* Gate oxide */}
            <rect x="200" y="112" width="160" height="14" rx="2" fill={gateOn ? "#3a3a1a" : "#2a2a1a"} stroke="#E8FF47" strokeWidth="1.5"/>
            <text x="280" y="123" textAnchor="middle" fill="#E8FF47" fontSize="8" fontFamily="monospace">SiO₂</text>
            {/* Gate electrode - highlights when on */}
            <rect x="210" y="80" width="140" height="32" rx="4" fill={gateOn ? "#2a1a3a" : "#1a1a2a"} stroke={gateOn ? "#C88FFF" : "#A47CFF"} strokeWidth={gateOn ? 2.5 : 2}/>
            <text x="280" y="100" textAnchor="middle" fill={gateOn ? "#C88FFF" : "#A47CFF"} fontSize="11" fontFamily="monospace" fontWeight="bold">Gate</text>
            {/* Channel region */}
            {gateOn ? (
              <rect x="200" y="126" width="160" height="10" rx="2" fill="#47FFE818" stroke="#47FFE8" strokeWidth="1">
                <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/>
              </rect>
            ) : (
              <line x1="200" y1="133" x2="360" y2="133" stroke="#47FFE833" strokeWidth="1" strokeDasharray="4 4"/>
            )}
            <text x="280" y={gateOn ? "142" : "145"} textAnchor="middle" fill={gateOn ? "#47FFE8" : "#47FFE844"} fontSize="8" fontFamily="monospace">
              {gateOn ? "N-channel ACTIVE" : "No channel (OFF)"}
            </text>
            {/* Electrons */}
            {electrons.map(e => (
              <g key={e.key}>
                <circle cx={e.x} cy={e.y} r="4" fill="#47FFC2" opacity="0.9">
                  <animate attributeName="r" values="3.5;4.5;3.5" dur="0.6s" repeatCount="indefinite"/>
                </circle>
                <text x={e.x} y={e.y + 3.5} textAnchor="middle" fill="#0A0A0F" fontSize="6" fontFamily="monospace" fontWeight="bold">e⁻</text>
              </g>
            ))}
            {/* Electric field arrows when gate is on */}
            {gateOn && [240, 260, 280, 300, 320].map((x, i) => (
              <line key={i} x1={x} y1="112" x2={x} y2="126" stroke="#E8FF4766" strokeWidth="1">
                <animate attributeName="opacity" values="0.3;0.8;0.3" dur="1s" begin={`${i*0.15}s`} repeatCount="indefinite"/>
              </line>
            ))}
            {/* Terminal labels */}
            <line x1="140" y1="125" x2="140" y2="42" stroke="#888" strokeWidth="1.5"/>
            <circle cx="140" cy="38" r="4" fill="#47FFC2"/>
            <text x="140" y="26" textAnchor="middle" fill="#C0C0CC" fontSize="10" fontFamily="monospace" fontWeight="bold">S</text>
            <line x1="420" y1="125" x2="420" y2="42" stroke="#888" strokeWidth="1.5"/>
            <circle cx="420" cy="38" r="4" fill="#47FFC2"/>
            <text x="420" y="26" textAnchor="middle" fill="#C0C0CC" fontSize="10" fontFamily="monospace" fontWeight="bold">D</text>
            <line x1="280" y1="80" x2="280" y2="42" stroke="#888" strokeWidth="1.5"/>
            <circle cx="280" cy="38" r="4" fill="#A47CFF"/>
            <text x="280" y="26" textAnchor="middle" fill="#C0C0CC" fontSize="10" fontFamily="monospace" fontWeight="bold">G</text>
            {/* Current flow arrow */}
            {gateOn && (
              <g>
                <text x="280" y="280" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  Electron flow: S → D (conventional current: D → S)
                </text>
                <line x1="175" y1="290" x2="385" y2="290" stroke="#47FFC2" strokeWidth="1.5" markerEnd="url(#arrowG)"/>
                <defs><marker id="arrowG" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="#47FFC2"/></marker></defs>
              </g>
            )}
            {/* VGS label */}
            {gateOn && (
              <text x="520" y="65" textAnchor="middle" fill="#C88FFF" fontSize="10" fontFamily="monospace" fontWeight="bold">
                VGS {">"} Vth ✓
              </text>
            )}
            {!gateOn && (
              <text x="520" y="65" textAnchor="middle" fill="#666" fontSize="10" fontFamily="monospace">
                VGS = 0
              </text>
            )}
          </svg>
          <button
            onClick={() => setGateOn(g => !g)}
            style={{
              width: "100%", marginTop: 8, padding: "10px", borderRadius: 6, border: "none",
              background: gateOn ? "linear-gradient(135deg, #A47CFF, #47FFE8)" : "#1E1E2E",
              color: gateOn ? "#0A0A0F" : "#888",
              fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700,
              cursor: "pointer", letterSpacing: 1, transition: "all 0.3s"
            }}
          >
            {gateOn ? "⚡ GATE ON — Tap to turn OFF" : "Tap to apply VGS > Vth (turn ON)"}
          </button>
        </div>
      );
    };

    // Animated PMOS Diagram
    const PmosDiagram = () => {
      const [gateOn, setGateOn] = useState(false);
      const [tick, setTick] = useState(0);
      useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 60);
        return () => clearInterval(id);
      }, []);

      const holeCarriers = [];
      if (gateOn) {
        // Channel holes moving source → drain (right to left in PMOS, source is VDD side)
        for (let i = 0; i < 8; i++) {
          const phase = ((tick * 2.2 + i * 45) % 360);
          const x = 360 - (phase / 360) * 160;
          const y = 133 + Math.sin(phase * 0.1) * 3;
          holeCarriers.push({ x, y, key: `ch${i}` });
        }
        // Source lead holes flowing down
        for (let i = 0; i < 3; i++) {
          const phase = ((tick * 2.2 + i * 90) % 270);
          const y = 40 + (phase / 270) * 80;
          holeCarriers.push({ x: 140 + Math.sin(phase * 0.05) * 2, y, key: `sl${i}` });
        }
        // Drain lead holes flowing up
        for (let i = 0; i < 3; i++) {
          const phase = ((tick * 2.2 + i * 90) % 270);
          const y = 120 - (phase / 270) * 80;
          holeCarriers.push({ x: 420 + Math.sin(phase * 0.05) * 2, y, key: `dl${i}` });
        }
      }
      // Substrate electrons (always present)
      const subElectrons = [];
      for (let i = 0; i < 6; i++) {
        const bx = 100 + i * 80;
        const by = 195 + Math.sin(tick * 0.08 + i * 2) * 6;
        subElectrons.push({ x: bx, y: by, key: `e${i}` });
      }

      return (
        <div>
          <svg viewBox="0 0 580 310" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
            {/* Substrate */}
            <rect x="40" y="155" width="500" height="110" rx="6" fill="#1a1a2a" stroke="#47B8FF" strokeWidth="1.5" strokeDasharray="4 2"/>
            <text x="290" y="248" textAnchor="middle" fill="#47B8FF" fontSize="12" fontFamily="monospace">N-type Substrate / N-Well</text>
            {/* Substrate electrons */}
            {subElectrons.map(e => (
              <g key={e.key}>
                <circle cx={e.x} cy={e.y} r="4.5" fill="none" stroke="#47FFC244" strokeWidth="1.5"/>
                <text x={e.x} y={e.y + 3.5} textAnchor="middle" fill="#47FFC244" fontSize="7" fontFamily="monospace">e⁻</text>
              </g>
            ))}
            {/* P+ regions */}
            <rect x="80" y="125" width="120" height="55" rx="4" fill="#2a1a2a" stroke="#FF47A4" strokeWidth="1.5"/>
            <text x="140" y="157" textAnchor="middle" fill="#FF47A4" fontSize="11" fontFamily="monospace" fontWeight="bold">P+ Source</text>
            <rect x="360" y="125" width="120" height="55" rx="4" fill="#2a1a2a" stroke="#FF47A4" strokeWidth="1.5"/>
            <text x="420" y="157" textAnchor="middle" fill="#FF47A4" fontSize="11" fontFamily="monospace" fontWeight="bold">P+ Drain</text>
            {/* Gate oxide */}
            <rect x="200" y="112" width="160" height="14" rx="2" fill={gateOn ? "#3a3a1a" : "#2a2a1a"} stroke="#E8FF47" strokeWidth="1.5"/>
            <text x="280" y="123" textAnchor="middle" fill="#E8FF47" fontSize="8" fontFamily="monospace">SiO₂</text>
            {/* Gate electrode */}
            <rect x="210" y="80" width="140" height="32" rx="4" fill={gateOn ? "#2a1a3a" : "#1a1a2a"} stroke={gateOn ? "#C88FFF" : "#A47CFF"} strokeWidth={gateOn ? 2.5 : 2}/>
            <text x="280" y="100" textAnchor="middle" fill={gateOn ? "#C88FFF" : "#A47CFF"} fontSize="11" fontFamily="monospace" fontWeight="bold">Gate</text>
            {/* Channel region */}
            {gateOn ? (
              <rect x="200" y="126" width="160" height="10" rx="2" fill="#FF47A418" stroke="#FF47A4" strokeWidth="1">
                <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/>
              </rect>
            ) : (
              <line x1="200" y1="133" x2="360" y2="133" stroke="#FF47A433" strokeWidth="1" strokeDasharray="4 4"/>
            )}
            <text x="280" y={gateOn ? "142" : "145"} textAnchor="middle" fill={gateOn ? "#FF47A4" : "#FF47A444"} fontSize="8" fontFamily="monospace">
              {gateOn ? "P-channel ACTIVE" : "No channel (OFF)"}
            </text>
            {/* Hole carriers */}
            {holeCarriers.map(h => (
              <g key={h.key}>
                <circle cx={h.x} cy={h.y} r="4" fill="none" stroke="#FF47A4" strokeWidth="1.5" opacity="0.9">
                  <animate attributeName="r" values="3.5;4.5;3.5" dur="0.6s" repeatCount="indefinite"/>
                </circle>
                <text x={h.x} y={h.y + 3.5} textAnchor="middle" fill="#FF47A4" fontSize="7" fontFamily="monospace" fontWeight="bold">h⁺</text>
              </g>
            ))}
            {/* Electric field arrows when gate is on (pointing up — repelling electrons) */}
            {gateOn && [240, 260, 280, 300, 320].map((x, i) => (
              <line key={i} x1={x} y1="126" x2={x} y2="112" stroke="#E8FF4766" strokeWidth="1">
                <animate attributeName="opacity" values="0.3;0.8;0.3" dur="1s" begin={`${i*0.15}s`} repeatCount="indefinite"/>
              </line>
            ))}
            {/* Terminal labels */}
            <line x1="140" y1="125" x2="140" y2="42" stroke="#888" strokeWidth="1.5"/>
            <circle cx="140" cy="38" r="4" fill="#FF47A4"/>
            <text x="140" y="26" textAnchor="middle" fill="#C0C0CC" fontSize="10" fontFamily="monospace" fontWeight="bold">S (VDD)</text>
            <line x1="420" y1="125" x2="420" y2="42" stroke="#888" strokeWidth="1.5"/>
            <circle cx="420" cy="38" r="4" fill="#FF47A4"/>
            <text x="420" y="26" textAnchor="middle" fill="#C0C0CC" fontSize="10" fontFamily="monospace" fontWeight="bold">D</text>
            <line x1="280" y1="80" x2="280" y2="42" stroke="#888" strokeWidth="1.5"/>
            <circle cx="280" cy="38" r="4" fill="#A47CFF"/>
            <text x="280" y="26" textAnchor="middle" fill="#C0C0CC" fontSize="10" fontFamily="monospace" fontWeight="bold">G</text>
            {/* Current flow arrow */}
            {gateOn && (
              <g>
                <text x="280" y="280" textAnchor="middle" fill="#FF47A4" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  Hole flow: S → D (conventional current: S → D)
                </text>
                <defs><marker id="arrowP" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="#FF47A4"/></marker></defs>
                <line x1="385" y1="290" x2="175" y2="290" stroke="#FF47A4" strokeWidth="1.5" markerEnd="url(#arrowP)"/>
              </g>
            )}
            {/* VGS label */}
            {gateOn && (
              <text x="520" y="65" textAnchor="middle" fill="#C88FFF" fontSize="10" fontFamily="monospace" fontWeight="bold">
                VGS {"<"} −|Vth| ✓
              </text>
            )}
            {!gateOn && (
              <text x="520" y="65" textAnchor="middle" fill="#666" fontSize="10" fontFamily="monospace">
                VGS = 0
              </text>
            )}
          </svg>
          <button
            onClick={() => setGateOn(g => !g)}
            style={{
              width: "100%", marginTop: 8, padding: "10px", borderRadius: 6, border: "none",
              background: gateOn ? "linear-gradient(135deg, #A47CFF, #FF47A4)" : "#1E1E2E",
              color: gateOn ? "#0A0A0F" : "#888",
              fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700,
              cursor: "pointer", letterSpacing: 1, transition: "all 0.3s"
            }}
          >
            {gateOn ? "⚡ GATE ON — Tap to turn OFF" : "Tap to apply negative VGS (turn ON)"}
          </button>
        </div>
      );
    };

    // Animated Buck Converter
    const BuckDiagram = () => {
      const [phase, setPhase] = useState("off"); // "off", "on", "freewheeling"
      const [tick, setTick] = useState(0);
      const [auto, setAuto] = useState(false);
      useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 60);
        return () => clearInterval(id);
      }, []);
      useEffect(() => {
        if (!auto) return;
        const id = setInterval(() => setPhase(p => p === "on" ? "freewheeling" : "on"), 1800);
        return () => clearInterval(id);
      }, [auto]);

      const isOn = phase === "on";
      const isFW = phase === "freewheeling";
      const active = isOn || isFW;
      const pathColor = isOn ? "#47FFE8" : isFW ? "#A47CFF" : "#333";

      const dots = [];
      if (active) {
        const count = 6;
        for (let i = 0; i < count; i++) {
          const t = ((tick * 3 + i * (360/count)) % 360) / 360;
          let x, y;
          if (isOn) {
            // Vin → switch → inductor → cap/load → GND → back
            const path = [
              {x:50,y:75},{x:160,y:75},{x:260,y:75},{x:370,y:75},{x:450,y:75},
              {x:450,y:195},{x:50,y:195}
            ];
            const seg = Math.floor(t * (path.length - 1));
            const segT = (t * (path.length - 1)) - seg;
            const p1 = path[seg], p2 = path[Math.min(seg+1, path.length-1)];
            x = p1.x + (p2.x - p1.x) * segT;
            y = p1.y + (p2.y - p1.y) * segT;
          } else {
            // Inductor → load → GND → diode → inductor
            const path = [
              {x:260,y:75},{x:370,y:75},{x:450,y:75},{x:450,y:195},
              {x:170,y:195},{x:170,y:135},{x:170,y:95},{x:200,y:75}
            ];
            const seg = Math.floor(t * (path.length - 1));
            const segT = (t * (path.length - 1)) - seg;
            const p1 = path[seg], p2 = path[Math.min(seg+1, path.length-1)];
            x = p1.x + (p2.x - p1.x) * segT;
            y = p1.y + (p2.y - p1.y) * segT;
          }
          dots.push({x, y, key: `d${i}`});
        }
      }

      return (
        <div>
          <svg viewBox="0 0 520 260" style={{width:"100%",height:"auto",display:"block"}} xmlns="http://www.w3.org/2000/svg">
            <text x="260" y="18" textAnchor="middle" fill="#E8FF47" fontSize="11" fontFamily="monospace" fontWeight="bold">Buck Converter — Step Down</text>
            {/* Vin */}
            <rect x="20" y="55" width="55" height="38" rx="4" fill="#12121A" stroke="#FF6B47" strokeWidth="1.5"/>
            <text x="47" y="78" textAnchor="middle" fill="#FF6B47" fontSize="10" fontFamily="monospace">Vin</text>
            {/* MOSFET Switch */}
            <rect x="110" y="48" width="85" height="42" rx="4" fill={isOn ? "#47FFE815" : "#12121A"} stroke={isOn ? "#47FFE8" : "#555"} strokeWidth={isOn ? 2 : 1.5}/>
            <text x="152" y="67" textAnchor="middle" fill={isOn ? "#47FFE8" : "#888"} fontSize="9" fontFamily="monospace" fontWeight="bold">MOSFET</text>
            <text x="152" y="82" textAnchor="middle" fill={isOn ? "#47FFE8" : "#666"} fontSize="8" fontFamily="monospace">{isOn ? "CLOSED ✓" : "OPEN"}</text>
            <line x1="75" y1="75" x2="110" y2="75" stroke={isOn ? pathColor : "#555"} strokeWidth="1.5"/>
            <line x1="195" y1="75" x2="210" y2="75" stroke={active ? pathColor : "#555"} strokeWidth="1.5"/>
            {/* Diode */}
            <rect x="145" y="115" width="52" height="32" rx="4" fill={isFW ? "#A47CFF15" : "#12121A"} stroke={isFW ? "#A47CFF" : "#555"} strokeWidth={isFW ? 2 : 1.5}/>
            <text x="171" y="135" textAnchor="middle" fill={isFW ? "#A47CFF" : "#888"} fontSize="8" fontFamily="monospace" fontWeight="bold">{isFW ? "DIODE ✓" : "Diode"}</text>
            <line x1="171" y1="90" x2="171" y2="115" stroke={isFW ? "#A47CFF" : "#444"} strokeWidth="1"/>
            <line x1="171" y1="147" x2="171" y2="195" stroke={isFW ? "#A47CFF" : "#444"} strokeWidth="1"/>
            {/* Inductor */}
            <path d="M210,75 Q225,52 240,75 Q255,98 270,75 Q285,52 300,75 Q315,98 330,75" fill="none" stroke={active ? "#FF9F47" : "#555"} strokeWidth="2.5"/>
            <text x="270" y="55" textAnchor="middle" fill="#FF9F47" fontSize="10" fontFamily="monospace" fontWeight="bold">L</text>
            {active && <text x="270" y="100" textAnchor="middle" fill="#FF9F47" fontSize="8" fontFamily="monospace">{isOn ? "▲ charging" : "▼ discharging"}</text>}
            {/* Cap */}
            <rect x="352" y="95" width="36" height="55" rx="4" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="370" y="126" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace">C</text>
            <line x1="330" y1="75" x2="370" y2="75" stroke={active ? pathColor : "#555"} strokeWidth="1.5"/>
            <line x1="370" y1="75" x2="370" y2="95" stroke={active ? pathColor : "#555"} strokeWidth="1"/>
            <line x1="370" y1="150" x2="370" y2="195" stroke="#444" strokeWidth="1"/>
            {/* Vout */}
            <rect x="410" y="55" width="55" height="38" rx="4" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="437" y="78" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace">Vout</text>
            <line x1="370" y1="75" x2="410" y2="75" stroke={active ? pathColor : "#555"} strokeWidth="1.5"/>
            <line x1="465" y1="75" x2="465" y2="195" stroke="#444" strokeWidth="1"/>
            {/* GND */}
            <line x1="47" y1="195" x2="465" y2="195" stroke="#555" strokeWidth="1.5"/>
            <text x="260" y="215" textAnchor="middle" fill="#555" fontSize="9" fontFamily="monospace">GND</text>
            <line x1="47" y1="93" x2="47" y2="195" stroke="#444" strokeWidth="1"/>
            {/* Current dots */}
            {dots.map(d => (
              <circle key={d.key} cx={d.x} cy={d.y} r="4" fill={pathColor} opacity="0.9">
                <animate attributeName="r" values="3;5;3" dur="0.5s" repeatCount="indefinite"/>
              </circle>
            ))}
            {/* Formula */}
            <text x="260" y="240" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">Vout = Vin × D   |   D = Vout/Vin</text>
            {/* Phase label */}
            {active && <rect x="350" y="28" width="160" height="22" rx="4" fill={isOn ? "#47FFE815" : "#A47CFF15"} stroke={pathColor} strokeWidth="1"/>}
            {active && <text x="430" y="43" textAnchor="middle" fill={pathColor} fontSize="9" fontFamily="monospace" fontWeight="bold">{isOn ? "Phase 1: Switch ON" : "Phase 2: Freewheel"}</text>}
          </svg>
          <div style={{display:"flex",gap:6,marginTop:8}}>
            <button onClick={() => { setAuto(false); setPhase("on"); }} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:isOn?"#47FFE8":"#1E1E2E",color:isOn?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
              Switch ON
            </button>
            <button onClick={() => { setAuto(false); setPhase("freewheeling"); }} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:isFW?"#A47CFF":"#1E1E2E",color:isFW?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
              Freewheeling
            </button>
            <button onClick={() => { setAuto(a => !a); if (!auto && phase==="off") setPhase("on"); }} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:auto?"linear-gradient(135deg,#E8FF47,#47FFC2)":"#1E1E2E",color:auto?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
              {auto ? "⚡ Auto" : "▶ Auto"}
            </button>
          </div>
        </div>
      );
    };

    // Animated LDO Diagram
    const LdoDiagram = () => {
      const [load, setLoad] = useState("off"); // "off","low","high"
      const [tick, setTick] = useState(0);
      useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 60);
        return () => clearInterval(id);
      }, []);

      const active = load !== "off";
      const isHigh = load === "high";
      const heatLevel = isHigh ? 1.0 : load === "low" ? 0.3 : 0;
      const vout = "1.8V";
      const vin = "3.7V";
      const eff = "49%";
      const waste = isHigh ? "0.95W heat" : "0.19W heat";
      const iLoad = isHigh ? "500mA" : "100mA";

      const dots = [];
      if (active) {
        const count = isHigh ? 8 : 4;
        for (let i = 0; i < count; i++) {
          const t = ((tick * 2.5 + i * (360/count)) % 360) / 360;
          const path = [{x:50,y:90},{x:150,y:90},{x:270,y:90},{x:370,y:90},{x:450,y:90},{x:450,y:190},{x:50,y:190}];
          const seg = Math.floor(t * (path.length - 1));
          const segT = (t * (path.length - 1)) - seg;
          const p1 = path[seg], p2 = path[Math.min(seg+1, path.length-1)];
          dots.push({x:p1.x+(p2.x-p1.x)*segT, y:p1.y+(p2.y-p1.y)*segT, key:`d${i}`});
        }
      }

      return (
        <div>
          <svg viewBox="0 0 520 260" style={{width:"100%",height:"auto",display:"block"}} xmlns="http://www.w3.org/2000/svg">
            <text x="260" y="18" textAnchor="middle" fill="#E8FF47" fontSize="11" fontFamily="monospace" fontWeight="bold">LDO Linear Regulator</text>
            {/* Vin */}
            <rect x="20" y="70" width="55" height="38" rx="4" fill="#12121A" stroke="#FF6B47" strokeWidth="1.5"/>
            <text x="47" y="86" textAnchor="middle" fill="#FF6B47" fontSize="9" fontFamily="monospace">Vin</text>
            <text x="47" y="100" textAnchor="middle" fill="#FF6B47" fontSize="10" fontFamily="monospace" fontWeight="bold">{vin}</text>
            <line x1="75" y1="90" x2="120" y2="90" stroke={active ? "#FF6B47" : "#555"} strokeWidth="1.5"/>
            {/* Pass Transistor (PMOS) */}
            <rect x="120" y="58" width="110" height="62" rx="6" fill={active ? (isHigh ? "#FF474425" : "#FF6B4715") : "#12121A"} stroke={active ? "#FF6B47" : "#555"} strokeWidth={active ? 2 : 1.5}/>
            <text x="175" y="78" textAnchor="middle" fill={active ? "#FF6B47" : "#888"} fontSize="9" fontFamily="monospace" fontWeight="bold">PMOS Pass</text>
            <text x="175" y="92" textAnchor="middle" fill={active ? "#FF6B47" : "#666"} fontSize="8" fontFamily="monospace">Transistor</text>
            {/* Heat visualization */}
            {active && (
              <g>
                {[0,1,2].map(i => {
                  const yo = 105 + i * 3;
                  return <text key={i} x={145 + i*15} y={yo} fill={isHigh ? "#FF4744" : "#FF6B4788"} fontSize="9" fontFamily="monospace" opacity={0.5 + heatLevel * 0.5}>
                    {isHigh ? "🔥" : "~"}
                    <animate attributeName="opacity" values={`${0.3+heatLevel*0.3};${0.7+heatLevel*0.3};${0.3+heatLevel*0.3}`} dur="1s" begin={`${i*0.3}s`} repeatCount="indefinite"/>
                  </text>
                })}
              </g>
            )}
            <line x1="230" y1="90" x2="270" y2="90" stroke={active ? "#47FFC2" : "#555"} strokeWidth="1.5"/>
            {/* Error Amp + Reference */}
            <rect x="270" y="125" width="90" height="50" rx="4" fill="#12121A" stroke="#A47CFF" strokeWidth="1.5"/>
            <text x="315" y="147" textAnchor="middle" fill="#A47CFF" fontSize="8" fontFamily="monospace" fontWeight="bold">Error Amp</text>
            <text x="315" y="161" textAnchor="middle" fill="#666" fontSize="7" fontFamily="monospace">Vref = {vout}</text>
            {/* Feedback line */}
            <line x1="315" y1="125" x2="315" y2="90" stroke="#A47CFF" strokeWidth="1" strokeDasharray="3 2"/>
            <line x1="315" y1="90" x2="370" y2="90" stroke={active ? "#47FFC2" : "#555"} strokeWidth="1.5"/>
            <line x1="175" y1="125" x2="175" y2="138" stroke="#A47CFF" strokeWidth="1" strokeDasharray="3 2"/>
            <line x1="175" y1="138" x2="175" y2="150" stroke="#A47CFF" strokeWidth="1" strokeDasharray="3 2"/>
            <line x1="175" y1="150" x2="270" y2="150" stroke="#A47CFF" strokeWidth="1" strokeDasharray="3 2"/>
            <text x="220" y="145" textAnchor="middle" fill="#A47CFF" fontSize="7" fontFamily="monospace">control</text>
            {/* Output cap */}
            <rect x="375" y="105" width="30" height="45" rx="4" fill="#12121A" stroke="#47FFC2" strokeWidth="1"/>
            <text x="390" y="131" textAnchor="middle" fill="#47FFC2" fontSize="8" fontFamily="monospace">C</text>
            <line x1="390" y1="90" x2="390" y2="105" stroke={active ? "#47FFC2" : "#555"} strokeWidth="1"/>
            <line x1="390" y1="150" x2="390" y2="190" stroke="#444" strokeWidth="1"/>
            {/* Vout */}
            <rect x="420" y="70" width="55" height="38" rx="4" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="447" y="86" textAnchor="middle" fill="#47FFC2" fontSize="9" fontFamily="monospace">Vout</text>
            <text x="447" y="100" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace" fontWeight="bold">{vout}</text>
            <line x1="390" y1="90" x2="420" y2="90" stroke={active ? "#47FFC2" : "#555"} strokeWidth="1.5"/>
            <line x1="475" y1="90" x2="475" y2="190" stroke="#444" strokeWidth="1"/>
            {/* GND */}
            <line x1="47" y1="190" x2="475" y2="190" stroke="#555" strokeWidth="1.5"/>
            <text x="260" y="207" textAnchor="middle" fill="#555" fontSize="9" fontFamily="monospace">GND</text>
            <line x1="47" y1="108" x2="47" y2="190" stroke="#444" strokeWidth="1"/>
            {/* Current dots */}
            {dots.map(d => (
              <circle key={d.key} cx={d.x} cy={d.y} r="3.5" fill="#47FFC2" opacity="0.9">
                <animate attributeName="r" values="3;4.5;3" dur="0.5s" repeatCount="indefinite"/>
              </circle>
            ))}
            {/* Stats */}
            {active && (
              <g>
                <text x="260" y="228" textAnchor="middle" fill="#888" fontSize="9" fontFamily="monospace">η = {eff}  |  Iload = {iLoad}  |  {waste}</text>
                <text x="260" y="245" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">P_waste = (Vin − Vout) × Iload</text>
              </g>
            )}
          </svg>
          <div style={{display:"flex",gap:6,marginTop:8}}>
            {["off","low","high"].map(l => (
              <button key={l} onClick={() => setLoad(l)} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:load===l?(l==="high"?"#FF4744":l==="low"?"#FF9F47":"#1E1E2E"):"#1E1E2E",color:load===l?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
                {l === "off" ? "Off" : l === "low" ? "Low Load (100mA)" : "High Load (500mA)"}
              </button>
            ))}
          </div>
        </div>
      );
    };

    // Animated Boost Converter
    const BoostDiagram = () => {
      const [phase, setPhase] = useState("off");
      const [tick, setTick] = useState(0);
      const [auto, setAuto] = useState(false);
      useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 60);
        return () => clearInterval(id);
      }, []);
      useEffect(() => {
        if (!auto) return;
        const id = setInterval(() => setPhase(p => p === "charge" ? "boost" : "charge"), 1800);
        return () => clearInterval(id);
      }, [auto]);

      const isCharge = phase === "charge";
      const isBoost = phase === "boost";
      const active = isCharge || isBoost;
      const pathColor = isCharge ? "#FF9F47" : isBoost ? "#47FFC2" : "#333";

      const dots = [];
      if (active) {
        const count = 6;
        for (let i = 0; i < count; i++) {
          const t = ((tick * 3 + i * (360/count)) % 360) / 360;
          let path;
          if (isCharge) {
            // Vin → inductor → MOSFET → GND → back to Vin
            path = [{x:50,y:85},{x:130,y:85},{x:200,y:85},{x:270,y:85},{x:270,y:185},{x:50,y:185}];
          } else {
            // Vin → inductor → diode → cap/load → GND → back
            path = [{x:50,y:85},{x:130,y:85},{x:200,y:85},{x:320,y:85},{x:390,y:85},{x:455,y:85},{x:455,y:185},{x:50,y:185}];
          }
          const seg = Math.floor(t * (path.length - 1));
          const segT = (t * (path.length - 1)) - seg;
          const p1 = path[seg], p2 = path[Math.min(seg+1, path.length-1)];
          dots.push({x:p1.x+(p2.x-p1.x)*segT, y:p1.y+(p2.y-p1.y)*segT, key:`d${i}`});
        }
      }

      return (
        <div>
          <svg viewBox="0 0 520 260" style={{width:"100%",height:"auto",display:"block"}} xmlns="http://www.w3.org/2000/svg">
            <text x="260" y="18" textAnchor="middle" fill="#E8FF47" fontSize="11" fontFamily="monospace" fontWeight="bold">Boost Converter — Step Up</text>
            {/* Vin */}
            <rect x="20" y="65" width="55" height="38" rx="4" fill="#12121A" stroke="#FF6B47" strokeWidth="1.5"/>
            <text x="47" y="88" textAnchor="middle" fill="#FF6B47" fontSize="10" fontFamily="monospace">Vin</text>
            <line x1="75" y1="85" x2="90" y2="85" stroke={active ? "#FF6B47" : "#555"} strokeWidth="1.5"/>
            {/* Inductor — comes FIRST in boost topology */}
            <path d="M90,85 Q105,62 120,85 Q135,108 150,85 Q165,62 180,85 Q195,108 210,85" fill="none" stroke={active ? "#FF9F47" : "#555"} strokeWidth="2.5"/>
            <text x="150" y="62" textAnchor="middle" fill="#FF9F47" fontSize="10" fontFamily="monospace" fontWeight="bold">L</text>
            {active && <text x="150" y="108" textAnchor="middle" fill="#FF9F47" fontSize="8" fontFamily="monospace">{isCharge ? "▲ charging" : "▼ releasing"}</text>}
            <line x1="210" y1="85" x2="270" y2="85" stroke={active ? pathColor : "#555"} strokeWidth="1.5"/>
            {/* MOSFET Switch — to ground */}
            <rect x="240" y="110" width="65" height="40" rx="4" fill={isCharge ? "#47FFE815" : "#12121A"} stroke={isCharge ? "#47FFE8" : "#555"} strokeWidth={isCharge ? 2 : 1.5}/>
            <text x="272" y="128" textAnchor="middle" fill={isCharge ? "#47FFE8" : "#888"} fontSize="8" fontFamily="monospace" fontWeight="bold">MOSFET</text>
            <text x="272" y="142" textAnchor="middle" fill={isCharge ? "#47FFE8" : "#666"} fontSize="7" fontFamily="monospace">{isCharge ? "CLOSED ✓" : "OPEN"}</text>
            <line x1="270" y1="85" x2="270" y2="110" stroke={isCharge ? "#47FFE8" : "#444"} strokeWidth="1"/>
            <line x1="270" y1="150" x2="270" y2="185" stroke={isCharge ? "#47FFE8" : "#444"} strokeWidth="1"/>
            {/* Diode */}
            <rect x="295" y="65" width="52" height="32" rx="4" fill={isBoost ? "#A47CFF15" : "#12121A"} stroke={isBoost ? "#A47CFF" : "#555"} strokeWidth={isBoost ? 2 : 1.5}/>
            <text x="321" y="85" textAnchor="middle" fill={isBoost ? "#A47CFF" : "#888"} fontSize="8" fontFamily="monospace" fontWeight="bold">{isBoost ? "DIODE ✓" : "Diode"}</text>
            <line x1="347" y1="85" x2="380" y2="85" stroke={isBoost ? "#47FFC2" : "#555"} strokeWidth="1.5"/>
            {/* Output Cap */}
            <rect x="380" y="100" width="30" height="50" rx="4" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="395" y="129" textAnchor="middle" fill="#47FFC2" fontSize="9" fontFamily="monospace">C</text>
            <line x1="395" y1="85" x2="395" y2="100" stroke={isBoost ? "#47FFC2" : "#555"} strokeWidth="1"/>
            <line x1="395" y1="150" x2="395" y2="185" stroke="#444" strokeWidth="1"/>
            {/* Vout */}
            <rect x="425" y="65" width="55" height="38" rx="4" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
            <text x="452" y="82" textAnchor="middle" fill="#47FFC2" fontSize="9" fontFamily="monospace">Vout</text>
            <text x="452" y="96" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace" fontWeight="bold">{">"} Vin</text>
            <line x1="395" y1="85" x2="425" y2="85" stroke={isBoost ? "#47FFC2" : "#555"} strokeWidth="1.5"/>
            <line x1="480" y1="85" x2="480" y2="185" stroke="#444" strokeWidth="1"/>
            {/* GND */}
            <line x1="47" y1="185" x2="480" y2="185" stroke="#555" strokeWidth="1.5"/>
            <text x="260" y="203" textAnchor="middle" fill="#555" fontSize="9" fontFamily="monospace">GND</text>
            <line x1="47" y1="103" x2="47" y2="185" stroke="#444" strokeWidth="1"/>
            {/* Current dots */}
            {dots.map(d => (
              <circle key={d.key} cx={d.x} cy={d.y} r="4" fill={pathColor} opacity="0.9">
                <animate attributeName="r" values="3;5;3" dur="0.5s" repeatCount="indefinite"/>
              </circle>
            ))}
            {/* Formula */}
            <text x="260" y="225" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">Vout = Vin / (1 − D)   |   D = 1 − Vin/Vout</text>
            {/* Phase label */}
            {active && <rect x="340" y="30" width="170" height="22" rx="4" fill={isCharge ? "#FF9F4715" : "#47FFC215"} stroke={pathColor} strokeWidth="1"/>}
            {active && <text x="425" y="45" textAnchor="middle" fill={pathColor} fontSize="9" fontFamily="monospace" fontWeight="bold">{isCharge ? "Phase 1: Store Energy" : "Phase 2: Boost Output"}</text>}
          </svg>
          <div style={{display:"flex",gap:6,marginTop:8}}>
            <button onClick={() => { setAuto(false); setPhase("charge"); }} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:isCharge?"#FF9F47":"#1E1E2E",color:isCharge?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
              Charge L
            </button>
            <button onClick={() => { setAuto(false); setPhase("boost"); }} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:isBoost?"#47FFC2":"#1E1E2E",color:isBoost?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
              Boost
            </button>
            <button onClick={() => { setAuto(a => !a); if (!auto && phase==="off") setPhase("charge"); }} style={{flex:1,padding:"9px",borderRadius:6,border:"none",background:auto?"linear-gradient(135deg,#E8FF47,#47FFC2)":"#1E1E2E",color:auto?"#0A0A0F":"#888",fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:700,cursor:"pointer",transition:"all 0.3s"}}>
              {auto ? "⚡ Auto" : "▶ Auto"}
            </button>
          </div>
        </div>
      );
    };

    const DiagramSVG = ({ type }) => {
      const w = 580, h = 340;
      const svgStyle = { width: "100%", height: "auto", display: "block" };

      if (type === "nmos") return <NmosDiagram />;
      if (type === "pmos") return <PmosDiagram />;
      if (type === "buck") return <BuckDiagram />;
      if (type === "ldo") return <LdoDiagram />;
      if (type === "boost") return <BoostDiagram />;

      if (type === "cmos") return (
        <svg viewBox="0 0 400 340" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* VDD rail */}
          <line x1="100" y1="30" x2="300" y2="30" stroke="#FF6B47" strokeWidth="2"/>
          <text x="200" y="22" textAnchor="middle" fill="#FF6B47" fontSize="12" fontFamily="monospace" fontWeight="bold">VDD</text>
          {/* PMOS */}
          <rect x="150" y="50" width="100" height="60" rx="6" fill="#2a1a2a" stroke="#FF47A4" strokeWidth="2"/>
          <text x="200" y="76" textAnchor="middle" fill="#FF47A4" fontSize="11" fontFamily="monospace" fontWeight="bold">PMOS</text>
          <text x="200" y="90" textAnchor="middle" fill="#888" fontSize="9" fontFamily="monospace">Pull-up to VDD</text>
          {/* PMOS connections */}
          <line x1="200" y1="30" x2="200" y2="50" stroke="#888" strokeWidth="1.5"/>
          <line x1="200" y1="110" x2="200" y2="170" stroke="#888" strokeWidth="1.5"/>
          {/* Output node */}
          <circle cx="200" cy="170" r="5" fill="#E8FF47" stroke="#E8FF47" strokeWidth="1"/>
          <line x1="200" y1="170" x2="300" y2="170" stroke="#E8FF47" strokeWidth="2"/>
          <text x="316" y="174" fill="#E8FF47" fontSize="12" fontFamily="monospace" fontWeight="bold">OUT</text>
          {/* NMOS */}
          <rect x="150" y="190" width="100" height="60" rx="6" fill="#1a2a1a" stroke="#47FFC2" strokeWidth="2"/>
          <text x="200" y="216" textAnchor="middle" fill="#47FFC2" fontSize="11" fontFamily="monospace" fontWeight="bold">NMOS</text>
          <text x="200" y="230" textAnchor="middle" fill="#888" fontSize="9" fontFamily="monospace">Pull-down to GND</text>
          <line x1="200" y1="170" x2="200" y2="190" stroke="#888" strokeWidth="1.5"/>
          <line x1="200" y1="250" x2="200" y2="290" stroke="#888" strokeWidth="1.5"/>
          {/* GND rail */}
          <line x1="100" y1="290" x2="300" y2="290" stroke="#47B8FF" strokeWidth="2"/>
          <text x="200" y="308" textAnchor="middle" fill="#47B8FF" fontSize="12" fontFamily="monospace" fontWeight="bold">GND</text>
          {/* Input */}
          <line x1="60" y1="80" x2="150" y2="80" stroke="#A47CFF" strokeWidth="1.5"/>
          <line x1="60" y1="80" x2="60" y2="220" stroke="#A47CFF" strokeWidth="1.5"/>
          <line x1="60" y1="220" x2="150" y2="220" stroke="#A47CFF" strokeWidth="1.5"/>
          <text x="40" y="154" textAnchor="middle" fill="#A47CFF" fontSize="12" fontFamily="monospace" fontWeight="bold">IN</text>
          {/* State labels */}
          <rect x="20" y="318" width="360" height="20" rx="3" fill="#12121A"/>
          <text x="200" y="332" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">IN=HIGH → NMOS ON, PMOS OFF → OUT=LOW  |  IN=LOW → PMOS ON, NMOS OFF → OUT=HIGH</text>
        </svg>
      );

      if (type === "power_mosfet") return (
        <svg viewBox="0 0 560 260" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Vertical structure */}
          <rect x="80" y="20" width="200" height="30" rx="3" fill="#1a1a2a" stroke="#A47CFF" strokeWidth="1.5"/>
          <text x="180" y="40" textAnchor="middle" fill="#A47CFF" fontSize="11" fontFamily="monospace" fontWeight="bold">Source (top metal)</text>
          <rect x="80" y="50" width="200" height="25" rx="2" fill="#1a2a1a" stroke="#47FFC2" strokeWidth="1"/>
          <text x="180" y="67" textAnchor="middle" fill="#47FFC2" fontSize="9" fontFamily="monospace">N+ Source</text>
          <rect x="80" y="75" width="200" height="30" rx="2" fill="#2a1a1a" stroke="#FF6B47" strokeWidth="1"/>
          <text x="180" y="94" textAnchor="middle" fill="#FF6B47" fontSize="9" fontFamily="monospace">P-Body</text>
          <rect x="130" y="82" width="100" height="16" rx="2" fill="#1a1a1a" stroke="#E8FF47" strokeWidth="1"/>
          <text x="180" y="93" textAnchor="middle" fill="#E8FF47" fontSize="7" fontFamily="monospace">Gate (trench)</text>
          <rect x="80" y="105" width="200" height="60" rx="2" fill="#1a2a1a" stroke="#47FFC2" strokeWidth="1" strokeDasharray="4 2"/>
          <text x="180" y="140" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace">N- Epitaxial (drift region)</text>
          <rect x="80" y="165" width="200" height="30" rx="2" fill="#0a2a0a" stroke="#47FFC2" strokeWidth="1.5"/>
          <text x="180" y="184" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace">N+ Substrate</text>
          <rect x="80" y="195" width="200" height="25" rx="3" fill="#1a1a2a" stroke="#A47CFF" strokeWidth="1.5"/>
          <text x="180" y="212" textAnchor="middle" fill="#A47CFF" fontSize="11" fontFamily="monospace" fontWeight="bold">Drain (bottom)</text>
          {/* Arrow showing current flow */}
          <text x="320" y="40" fill="#888" fontSize="10" fontFamily="monospace">Current flows</text>
          <text x="320" y="55" fill="#888" fontSize="10" fontFamily="monospace">vertically ↕</text>
          {/* Key specs */}
          <rect x="320" y="80" width="210" height="140" rx="6" fill="#12121A" stroke="#333" strokeWidth="1"/>
          <text x="330" y="100" fill="#E8FF47" fontSize="10" fontFamily="monospace" fontWeight="bold">Key Power MOSFET Specs:</text>
          <text x="330" y="120" fill="#888" fontSize="9" fontFamily="monospace">Rds(on): 1mΩ – 500mΩ</text>
          <text x="330" y="136" fill="#888" fontSize="9" fontFamily="monospace">VDS(max): 20V – 600V+</text>
          <text x="330" y="152" fill="#888" fontSize="9" fontFamily="monospace">ID(max): 1A – 300A+</text>
          <text x="330" y="168" fill="#888" fontSize="9" fontFamily="monospace">Qg: 5nC – 500nC</text>
          <text x="330" y="184" fill="#888" fontSize="9" fontFamily="monospace">P = I²×Rds(on) + Qg×Vg×f</text>
          <text x="330" y="204" fill="#666" fontSize="8" fontFamily="monospace">(conduction)  (switching)</text>
        </svg>
      );

      if (type === "bjt_vs_fet") return (
        <svg viewBox="0 0 560 240" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* BJT side */}
          <rect x="20" y="20" width="240" height="200" rx="8" fill="#12121A" stroke="#FF6B47" strokeWidth="1.5"/>
          <text x="140" y="45" textAnchor="middle" fill="#FF6B47" fontSize="13" fontFamily="monospace" fontWeight="bold">BJT (NPN)</text>
          <text x="140" y="70" textAnchor="middle" fill="#888" fontSize="10" fontFamily="monospace">Current-controlled</text>
          <text x="140" y="90" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">Ic = β × Ib</text>
          <text x="40" y="120" fill="#888" fontSize="9" fontFamily="monospace">✓ High gm per mA</text>
          <text x="40" y="138" fill="#888" fontSize="9" fontFamily="monospace">✓ Low noise (analog)</text>
          <text x="40" y="156" fill="#888" fontSize="9" fontFamily="monospace">✗ Base current needed</text>
          <text x="40" y="174" fill="#888" fontSize="9" fontFamily="monospace">✗ Slow (minority carriers)</text>
          <text x="40" y="196" fill="#555" fontSize="8" fontFamily="monospace">Use: precision analog, bandgaps</text>
          {/* MOSFET side */}
          <rect x="300" y="20" width="240" height="200" rx="8" fill="#12121A" stroke="#47FFE8" strokeWidth="1.5"/>
          <text x="420" y="45" textAnchor="middle" fill="#47FFE8" fontSize="13" fontFamily="monospace" fontWeight="bold">MOSFET (NMOS)</text>
          <text x="420" y="70" textAnchor="middle" fill="#888" fontSize="10" fontFamily="monospace">Voltage-controlled</text>
          <text x="420" y="90" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">Id = f(Vgs)</text>
          <text x="320" y="120" fill="#888" fontSize="9" fontFamily="monospace">✓ Zero DC gate current</text>
          <text x="320" y="138" fill="#888" fontSize="9" fontFamily="monospace">✓ Fast switching</text>
          <text x="320" y="156" fill="#888" fontSize="9" fontFamily="monospace">✓ Scales to nm for VLSI</text>
          <text x="320" y="174" fill="#888" fontSize="9" fontFamily="monospace">✗ ESD sensitive (thin oxide)</text>
          <text x="320" y="196" fill="#555" fontSize="8" fontFamily="monospace">Use: CMOS logic, power, switching</text>
        </svg>
      );

      if (type === "inductor") return (
        <svg viewBox="0 0 560 260" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Coil representation */}
          <path d="M80,130 Q110,80 140,130 Q170,180 200,130 Q230,80 260,130 Q290,180 320,130 Q350,80 380,130" fill="none" stroke="#FF9F47" strokeWidth="3"/>
          <line x1="40" y1="130" x2="80" y2="130" stroke="#FF9F47" strokeWidth="2"/>
          <line x1="380" y1="130" x2="420" y2="130" stroke="#FF9F47" strokeWidth="2"/>
          <circle cx="40" cy="130" r="4" fill="#FF9F47"/>
          <circle cx="420" cy="130" r="4" fill="#FF9F47"/>
          {/* Magnetic field lines */}
          {[100, 160, 220, 280, 340].map((x, i) => (
            <ellipse key={i} cx={x+20} cy="130" rx="15" ry="40" fill="none" stroke="#47FFE822" strokeWidth="1" strokeDasharray="3 3"/>
          ))}
          <text x="230" y="60" textAnchor="middle" fill="#47FFE8" fontSize="10" fontFamily="monospace">Magnetic field lines (B)</text>
          {/* Formulas */}
          <rect x="440" y="40" width="110" height="180" rx="6" fill="#12121A" stroke="#333" strokeWidth="1"/>
          <text x="495" y="65" textAnchor="middle" fill="#E8FF47" fontSize="10" fontFamily="monospace" fontWeight="bold">Key Formulas</text>
          <text x="450" y="90" fill="#888" fontSize="9" fontFamily="monospace">V = L(di/dt)</text>
          <text x="450" y="112" fill="#888" fontSize="9" fontFamily="monospace">E = ½LI²</text>
          <text x="450" y="134" fill="#888" fontSize="9" fontFamily="monospace">L = µN²A/l</text>
          <text x="450" y="156" fill="#888" fontSize="9" fontFamily="monospace">XL = 2πfL</text>
          <text x="450" y="185" fill="#555" fontSize="8" fontFamily="monospace">V = voltage</text>
          <text x="450" y="198" fill="#555" fontSize="8" fontFamily="monospace">E = energy</text>
          <text x="450" y="211" fill="#555" fontSize="8" fontFamily="monospace">XL = impedance</text>
          {/* Labels */}
          <text x="22" y="118" fill="#C0C0CC" fontSize="10" fontFamily="monospace">I →</text>
          <text x="230" y="200" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">Opposes changes in current</text>
        </svg>
      );

      if (type === "inductor_types") return (
        <svg viewBox="0 0 560 220" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {[
            { x: 10, label: "Air Core", desc: "RF, high freq", color: "#888", inner: "none" },
            { x: 150, label: "Ferrite Core", desc: "SMPS, filters", color: "#FF9F47", inner: "#FF9F4733" },
            { x: 290, label: "Power Inductor", desc: "DC-DC converters", color: "#47FFC2", inner: "#47FFC233" },
            { x: 430, label: "Ferrite Bead", desc: "EMI suppression", color: "#A47CFF", inner: "#A47CFF33" },
          ].map((t, i) => (
            <g key={i}>
              <rect x={t.x} y="20" width="120" height="160" rx="8" fill="#12121A" stroke={t.color} strokeWidth="1.5"/>
              {/* Mini coil */}
              <path d={`M${t.x+30},80 Q${t.x+45},60 ${t.x+60},80 Q${t.x+75},100 ${t.x+90},80`} fill="none" stroke={t.color} strokeWidth="2"/>
              {t.inner !== "none" && <rect x={t.x+40} y="65" width="40" height="30" rx="4" fill={t.inner} stroke={t.color} strokeWidth="0.5"/>}
              <text x={t.x+60} y="135" textAnchor="middle" fill={t.color} fontSize="10" fontFamily="monospace" fontWeight="bold">{t.label}</text>
              <text x={t.x+60} y="155" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">{t.desc}</text>
            </g>
          ))}
        </svg>
      );

      if (type === "faraday") return (
        <svg viewBox="0 0 560 240" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Faraday's Law */}
          <rect x="20" y="20" width="250" height="200" rx="8" fill="#12121A" stroke="#FF9F47" strokeWidth="1.5"/>
          <text x="145" y="48" textAnchor="middle" fill="#FF9F47" fontSize="13" fontFamily="monospace" fontWeight="bold">Faraday's Law</text>
          <text x="145" y="80" textAnchor="middle" fill="#E8FF47" fontSize="14" fontFamily="monospace">V = −N × dΦ/dt</text>
          <text x="40" y="110" fill="#888" fontSize="9" fontFamily="monospace">V = induced EMF (volts)</text>
          <text x="40" y="128" fill="#888" fontSize="9" fontFamily="monospace">N = number of turns</text>
          <text x="40" y="146" fill="#888" fontSize="9" fontFamily="monospace">Φ = magnetic flux (Wb)</text>
          <text x="40" y="164" fill="#888" fontSize="9" fontFamily="monospace">t = time (seconds)</text>
          <text x="40" y="192" fill="#555" fontSize="8" fontFamily="monospace">Faster flux change =</text>
          <text x="40" y="206" fill="#555" fontSize="8" fontFamily="monospace">more induced voltage</text>
          {/* Lenz's Law */}
          <rect x="290" y="20" width="250" height="200" rx="8" fill="#12121A" stroke="#47FFE8" strokeWidth="1.5"/>
          <text x="415" y="48" textAnchor="middle" fill="#47FFE8" fontSize="13" fontFamily="monospace" fontWeight="bold">Lenz's Law</text>
          <text x="415" y="80" textAnchor="middle" fill="#E8FF47" fontSize="12" fontFamily="monospace">The "−" sign matters!</text>
          <text x="310" y="110" fill="#888" fontSize="9" fontFamily="monospace">Induced EMF opposes</text>
          <text x="310" y="128" fill="#888" fontSize="9" fontFamily="monospace">the change that caused it</text>
          <text x="310" y="158" fill="#888" fontSize="9" fontFamily="monospace">↑ flux → induced current</text>
          <text x="310" y="173" fill="#888" fontSize="9" fontFamily="monospace">  creates opposing field</text>
          <text x="310" y="200" fill="#555" fontSize="8" fontFamily="monospace">Energy conservation!</text>
          <text x="310" y="214" fill="#555" fontSize="8" fontFamily="monospace">Without it → perpetual motion</text>
        </svg>
      );

      if (type === "protocols") return (
        <svg viewBox="0 0 560 260" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {[
            { y: 10, name: "UART", wires: "TX, RX, GND", speed: "~115.2 kbps", mode: "Full duplex", type: "Async", color: "#E8FF47", devices: "Point-to-point" },
            { y: 90, name: "SPI", wires: "SCK, MOSI, MISO, CS", speed: "Up to 100 MHz", mode: "Full duplex", type: "Sync", color: "#47FFC2", devices: "1 CS per slave" },
            { y: 170, name: "I2C", wires: "SDA, SCL", speed: "100k–3.4 MHz", mode: "Half duplex", type: "Sync", color: "#47B8FF", devices: "Up to 127 addressed" },
          ].map((p, i) => (
            <g key={i}>
              <rect x="10" y={p.y} width="540" height="72" rx="6" fill="#12121A" stroke={p.color} strokeWidth="1.5"/>
              <text x="30" y={p.y+25} fill={p.color} fontSize="14" fontFamily="monospace" fontWeight="bold">{p.name}</text>
              <text x="30" y={p.y+45} fill="#888" fontSize="9" fontFamily="monospace">Wires: {p.wires}  |  {p.type}  |  {p.mode}</text>
              <text x="30" y={p.y+60} fill="#666" fontSize="9" fontFamily="monospace">Speed: {p.speed}  |  Devices: {p.devices}</text>
            </g>
          ))}
        </svg>
      );

      if (type === "diode_iv") return (
        <svg viewBox="0 0 560 320" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Axes */}
          <line x1="200" y1="20" x2="200" y2="280" stroke="#555" strokeWidth="1.5"/>
          <line x1="40" y1="200" x2="400" y2="200" stroke="#555" strokeWidth="1.5"/>
          <text x="405" y="204" fill="#888" fontSize="10" fontFamily="monospace">V</text>
          <text x="204" y="16" fill="#888" fontSize="10" fontFamily="monospace">I</text>
          {/* Reverse bias region */}
          <text x="80" y="218" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">Reverse</text>
          <text x="80" y="230" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">Bias</text>
          {/* Forward bias region */}
          <text x="330" y="218" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">Forward Bias</text>
          {/* Silicon diode curve */}
          <path d="M60,195 L195,195 C200,195 205,194 215,190 C230,182 245,160 260,110 C270,75 275,45 280,30" fill="none" stroke="#47FFC2" strokeWidth="2.5"/>
          <text x="285" y="35" fill="#47FFC2" fontSize="9" fontFamily="monospace" fontWeight="bold">Si (0.7V)</text>
          {/* Schottky diode curve */}
          <path d="M60,196 L195,196 C198,196 200,195 208,192 C218,186 228,170 238,140 C248,110 255,70 260,40" fill="none" stroke="#E8FF47" strokeWidth="2" strokeDasharray="6 3"/>
          <text x="265" y="45" fill="#E8FF47" fontSize="9" fontFamily="monospace" fontWeight="bold">Schottky (0.3V)</text>
          {/* Breakdown region */}
          <path d="M60,195 L60,196 C58,200 56,210 54,250 C53,265 52,275 50,280" fill="none" stroke="#FF6B47" strokeWidth="1.5" strokeDasharray="4 2"/>
          <text x="42" y="268" fill="#FF6B47" fontSize="8" fontFamily="monospace">Breakdown</text>
          {/* Knee voltage markers */}
          <line x1="240" y1="195" x2="240" y2="205" stroke="#47FFC2" strokeWidth="1"/>
          <text x="240" y="215" textAnchor="middle" fill="#47FFC2" fontSize="7" fontFamily="monospace">0.7V</text>
          <line x1="218" y1="195" x2="218" y2="205" stroke="#E8FF47" strokeWidth="1"/>
          <text x="218" y="215" textAnchor="middle" fill="#E8FF47" fontSize="7" fontFamily="monospace">0.3V</text>
          {/* Legend box */}
          <rect x="410" y="20" width="140" height="180" rx="6" fill="#12121A" stroke="#333" strokeWidth="1"/>
          <text x="480" y="42" textAnchor="middle" fill="#E8FF47" fontSize="10" fontFamily="monospace" fontWeight="bold">Diode Types</text>
          <text x="420" y="65" fill="#47FFC2" fontSize="9" fontFamily="monospace">● Silicon: 0.6-0.7V</text>
          <text x="420" y="85" fill="#E8FF47" fontSize="9" fontFamily="monospace">● Schottky: 0.2-0.3V</text>
          <text x="420" y="105" fill="#A47CFF" fontSize="9" fontFamily="monospace">● Germanium: ~0.3V</text>
          <text x="420" y="125" fill="#FF6B47" fontSize="9" fontFamily="monospace">● LED: 1.8-3.3V</text>
          <text x="420" y="152" fill="#666" fontSize="8" fontFamily="monospace">Forward drop set</text>
          <text x="420" y="165" fill="#666" fontSize="8" fontFamily="monospace">by junction type</text>
          <text x="420" y="178" fill="#666" fontSize="8" fontFamily="monospace">and material</text>
          {/* Annotations */}
          <text x="280" y="302" textAnchor="middle" fill="#666" fontSize="9" fontFamily="monospace">I-V Characteristic: exponential in forward bias, high resistance in reverse</text>
        </svg>
      );

      if (type === "filter_responses") return (
        <svg viewBox="0 0 560 320" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Low-pass */}
          <rect x="10" y="10" width="260" height="140" rx="6" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
          <text x="140" y="30" textAnchor="middle" fill="#47FFC2" fontSize="11" fontFamily="monospace" fontWeight="bold">Low-Pass Filter</text>
          <line x1="30" y1="50" x2="30" y2="130" stroke="#555" strokeWidth="1"/>
          <line x1="30" y1="70" x2="240" y2="70" stroke="#555" strokeWidth="0.5" strokeDasharray="2 2"/>
          <text x="24" y="73" fill="#888" fontSize="7" fontFamily="monospace">0dB</text>
          <line x1="30" y1="90" x2="240" y2="90" stroke="#555" strokeWidth="0.5" strokeDasharray="2 2"/>
          <text x="18" y="93" fill="#888" fontSize="7" fontFamily="monospace">-3dB</text>
          <line x1="30" y1="130" x2="240" y2="130" stroke="#555" strokeWidth="1"/>
          <text x="140" y="142" fill="#888" fontSize="7" fontFamily="monospace">Frequency →</text>
          {/* LPF curve */}
          <path d="M30,70 L120,70 C140,70 150,72 160,90 C175,115 200,125 240,128" fill="none" stroke="#47FFC2" strokeWidth="2.5"/>
          <text x="75" y="64" fill="#47FFC2" fontSize="7" fontFamily="monospace">Pass Band</text>
          <text x="195" y="122" fill="#666" fontSize="7" fontFamily="monospace">-20dB/dec</text>
          <line x1="150" y1="65" x2="150" y2="95" stroke="#E8FF47" strokeWidth="1" strokeDasharray="2 2"/>
          <text x="150" y="105" textAnchor="middle" fill="#E8FF47" fontSize="7" fontFamily="monospace">fc</text>

          {/* High-pass */}
          <rect x="290" y="10" width="260" height="140" rx="6" fill="#12121A" stroke="#FF47A4" strokeWidth="1.5"/>
          <text x="420" y="30" textAnchor="middle" fill="#FF47A4" fontSize="11" fontFamily="monospace" fontWeight="bold">High-Pass Filter</text>
          <line x1="310" y1="50" x2="310" y2="130" stroke="#555" strokeWidth="1"/>
          <line x1="310" y1="70" x2="520" y2="70" stroke="#555" strokeWidth="0.5" strokeDasharray="2 2"/>
          <text x="304" y="73" fill="#888" fontSize="7" fontFamily="monospace">0dB</text>
          <line x1="310" y1="90" x2="520" y2="90" stroke="#555" strokeWidth="0.5" strokeDasharray="2 2"/>
          <text x="298" y="93" fill="#888" fontSize="7" fontFamily="monospace">-3dB</text>
          <line x1="310" y1="130" x2="520" y2="130" stroke="#555" strokeWidth="1"/>
          <text x="420" y="142" fill="#888" fontSize="7" fontFamily="monospace">Frequency →</text>
          {/* HPF curve */}
          <path d="M310,128 C340,125 360,115 380,90 C390,72 400,70 420,70 L520,70" fill="none" stroke="#FF47A4" strokeWidth="2.5"/>
          <text x="460" y="64" fill="#FF47A4" fontSize="7" fontFamily="monospace">Pass Band</text>
          <text x="325" y="122" fill="#666" fontSize="7" fontFamily="monospace">+20dB/dec</text>
          <line x1="400" y1="65" x2="400" y2="95" stroke="#E8FF47" strokeWidth="1" strokeDasharray="2 2"/>
          <text x="400" y="105" textAnchor="middle" fill="#E8FF47" fontSize="7" fontFamily="monospace">fc</text>

          {/* Band-pass */}
          <rect x="10" y="170" width="260" height="140" rx="6" fill="#12121A" stroke="#A47CFF" strokeWidth="1.5"/>
          <text x="140" y="190" textAnchor="middle" fill="#A47CFF" fontSize="11" fontFamily="monospace" fontWeight="bold">Band-Pass Filter</text>
          <line x1="30" y1="210" x2="30" y2="290" stroke="#555" strokeWidth="1"/>
          <line x1="30" y1="230" x2="240" y2="230" stroke="#555" strokeWidth="0.5" strokeDasharray="2 2"/>
          <line x1="30" y1="290" x2="240" y2="290" stroke="#555" strokeWidth="1"/>
          <text x="140" y="302" fill="#888" fontSize="7" fontFamily="monospace">Frequency →</text>
          {/* BPF curve */}
          <path d="M30,288 C60,285 80,275 100,250 C110,235 120,230 140,230 C160,230 170,235 180,250 C200,275 220,285 240,288" fill="none" stroke="#A47CFF" strokeWidth="2.5"/>
          <text x="140" y="224" textAnchor="middle" fill="#A47CFF" fontSize="7" fontFamily="monospace">Pass Band</text>
          <line x1="110" y1="225" x2="110" y2="255" stroke="#E8FF47" strokeWidth="1" strokeDasharray="2 2"/>
          <text x="110" y="265" textAnchor="middle" fill="#E8FF47" fontSize="6" fontFamily="monospace">fL</text>
          <line x1="170" y1="225" x2="170" y2="255" stroke="#E8FF47" strokeWidth="1" strokeDasharray="2 2"/>
          <text x="170" y="265" textAnchor="middle" fill="#E8FF47" fontSize="6" fontFamily="monospace">fH</text>

          {/* Band-stop */}
          <rect x="290" y="170" width="260" height="140" rx="6" fill="#12121A" stroke="#FF9F47" strokeWidth="1.5"/>
          <text x="420" y="190" textAnchor="middle" fill="#FF9F47" fontSize="11" fontFamily="monospace" fontWeight="bold">Band-Stop (Notch)</text>
          <line x1="310" y1="210" x2="310" y2="290" stroke="#555" strokeWidth="1"/>
          <line x1="310" y1="230" x2="520" y2="230" stroke="#555" strokeWidth="0.5" strokeDasharray="2 2"/>
          <line x1="310" y1="290" x2="520" y2="290" stroke="#555" strokeWidth="1"/>
          <text x="420" y="302" fill="#888" fontSize="7" fontFamily="monospace">Frequency →</text>
          {/* BSF curve */}
          <path d="M310,230 C340,230 360,232 380,250 C390,265 400,288 420,288 C440,288 450,265 460,250 C480,232 500,230 520,230" fill="none" stroke="#FF9F47" strokeWidth="2.5"/>
          <text x="360" y="224" fill="#FF9F47" fontSize="7" fontFamily="monospace">Pass</text>
          <text x="475" y="224" fill="#FF9F47" fontSize="7" fontFamily="monospace">Pass</text>
          <text x="420" y="282" textAnchor="middle" fill="#666" fontSize="7" fontFamily="monospace">Reject</text>
        </svg>
      );

      if (type === "rc_circuits") return (
        <svg viewBox="0 0 560 300" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Low-pass RC circuit */}
          <rect x="10" y="10" width="260" height="135" rx="6" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
          <text x="140" y="30" textAnchor="middle" fill="#47FFC2" fontSize="11" fontFamily="monospace" fontWeight="bold">RC Low-Pass Filter</text>
          {/* Vin */}
          <circle cx="35" cy="65" r="3" fill="#E8FF47"/>
          <text x="25" y="58" fill="#E8FF47" fontSize="8" fontFamily="monospace">Vin</text>
          {/* Resistor */}
          <line x1="38" y1="65" x2="80" y2="65" stroke="#888" strokeWidth="1.5"/>
          <rect x="80" y="58" width="50" height="14" rx="3" fill="none" stroke="#FF9F47" strokeWidth="1.5"/>
          <text x="105" y="69" textAnchor="middle" fill="#FF9F47" fontSize="8" fontFamily="monospace">R</text>
          <line x1="130" y1="65" x2="170" y2="65" stroke="#888" strokeWidth="1.5"/>
          {/* Capacitor */}
          <line x1="170" y1="55" x2="170" y2="75" stroke="#47B8FF" strokeWidth="2"/>
          <line x1="178" y1="55" x2="178" y2="75" stroke="#47B8FF" strokeWidth="2"/>
          <text x="190" y="69" fill="#47B8FF" fontSize="8" fontFamily="monospace">C</text>
          {/* Ground */}
          <line x1="174" y1="75" x2="174" y2="95" stroke="#888" strokeWidth="1"/>
          <line x1="164" y1="95" x2="184" y2="95" stroke="#888" strokeWidth="1.5"/>
          <line x1="168" y1="99" x2="180" y2="99" stroke="#888" strokeWidth="1"/>
          <line x1="172" y1="103" x2="176" y2="103" stroke="#888" strokeWidth="0.5"/>
          {/* Vout */}
          <circle cx="170" cy="55" r="3" fill="#47FFC2"/>
          <text x="163" y="48" fill="#47FFC2" fontSize="8" fontFamily="monospace">Vout</text>
          {/* Return path */}
          <line x1="35" y1="65" x2="35" y2="95" stroke="#888" strokeWidth="1"/>
          <line x1="35" y1="95" x2="164" y2="95" stroke="#888" strokeWidth="1"/>
          {/* Formula */}
          <text x="140" y="125" textAnchor="middle" fill="#E8FF47" fontSize="9" fontFamily="monospace">fc = 1/(2πRC)</text>
          <text x="140" y="140" textAnchor="middle" fill="#666" fontSize="7" fontFamily="monospace">Rolloff: -20dB/decade</text>

          {/* High-pass RC circuit */}
          <rect x="290" y="10" width="260" height="135" rx="6" fill="#12121A" stroke="#FF47A4" strokeWidth="1.5"/>
          <text x="420" y="30" textAnchor="middle" fill="#FF47A4" fontSize="11" fontFamily="monospace" fontWeight="bold">RC High-Pass Filter</text>
          {/* Vin */}
          <circle cx="315" cy="65" r="3" fill="#E8FF47"/>
          <text x="305" y="58" fill="#E8FF47" fontSize="8" fontFamily="monospace">Vin</text>
          {/* Capacitor first */}
          <line x1="318" y1="65" x2="355" y2="65" stroke="#888" strokeWidth="1.5"/>
          <line x1="355" y1="55" x2="355" y2="75" stroke="#47B8FF" strokeWidth="2"/>
          <line x1="363" y1="55" x2="363" y2="75" stroke="#47B8FF" strokeWidth="2"/>
          <text x="348" y="52" fill="#47B8FF" fontSize="8" fontFamily="monospace">C</text>
          <line x1="363" y1="65" x2="430" y2="65" stroke="#888" strokeWidth="1.5"/>
          {/* Resistor to ground */}
          <rect x="423" y="68" width="14" height="40" rx="3" fill="none" stroke="#FF9F47" strokeWidth="1.5"/>
          <text x="445" y="90" fill="#FF9F47" fontSize="8" fontFamily="monospace">R</text>
          {/* Ground */}
          <line x1="430" y1="108" x2="430" y2="120" stroke="#888" strokeWidth="1"/>
          <line x1="420" y1="120" x2="440" y2="120" stroke="#888" strokeWidth="1.5"/>
          <line x1="424" y1="124" x2="436" y2="124" stroke="#888" strokeWidth="1"/>
          <line x1="428" y1="128" x2="432" y2="128" stroke="#888" strokeWidth="0.5"/>
          {/* Vout */}
          <circle cx="430" cy="55" r="3" fill="#FF47A4"/>
          <text x="436" y="52" fill="#FF47A4" fontSize="8" fontFamily="monospace">Vout</text>
          {/* Return */}
          <line x1="315" y1="65" x2="315" y2="120" stroke="#888" strokeWidth="1"/>
          <line x1="315" y1="120" x2="420" y2="120" stroke="#888" strokeWidth="1"/>
          {/* Formula */}
          <text x="420" y="140" textAnchor="middle" fill="#E8FF47" fontSize="9" fontFamily="monospace">fc = 1/(2πRC)</text>

          {/* Key concepts */}
          <rect x="10" y="160" width="540" height="130" rx="6" fill="#12121A" stroke="#333" strokeWidth="1"/>
          <text x="280" y="182" textAnchor="middle" fill="#E8FF47" fontSize="11" fontFamily="monospace" fontWeight="bold">Key Relationships</text>
          <text x="30" y="205" fill="#888" fontSize="9" fontFamily="monospace">At cutoff (fc): Xc = R, output = -3dB (70.7% of input)</text>
          <text x="30" y="225" fill="#888" fontSize="9" fontFamily="monospace">Capacitor: Xc = 1/(2πfC) — impedance decreases with frequency</text>
          <text x="30" y="245" fill="#888" fontSize="9" fontFamily="monospace">LPF: passes low freq (Xc high → voltage across C) blocks high freq (Xc low → shorts to GND)</text>
          <text x="30" y="265" fill="#888" fontSize="9" fontFamily="monospace">HPF: blocks low freq (Xc high → blocks signal) passes high freq (Xc low → passes through)</text>
          <text x="30" y="285" fill="#666" fontSize="8" fontFamily="monospace">Gain (LPF): Av = Vout/Vin = Xc/√(R²+Xc²)    |    Gain (HPF): Av = R/√(R²+Xc²)</text>
        </svg>
      );

      if (type === "current_sense") return (
        <svg viewBox="0 0 560 280" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* High-side sensing */}
          <rect x="10" y="10" width="260" height="255" rx="8" fill="#12121A" stroke="#47FFC2" strokeWidth="1.5"/>
          <text x="140" y="35" textAnchor="middle" fill="#47FFC2" fontSize="12" fontFamily="monospace" fontWeight="bold">High-Side Sensing</text>
          {/* Supply */}
          <text x="140" y="60" textAnchor="middle" fill="#FF6B47" fontSize="10" fontFamily="monospace">V+ Supply</text>
          <line x1="140" y1="65" x2="140" y2="80" stroke="#FF6B47" strokeWidth="1.5"/>
          {/* Sense resistor */}
          <rect x="115" y="80" width="50" height="20" rx="3" fill="none" stroke="#E8FF47" strokeWidth="2"/>
          <text x="140" y="94" textAnchor="middle" fill="#E8FF47" fontSize="8" fontFamily="monospace">Rsense</text>
          <line x1="140" y1="100" x2="140" y2="120" stroke="#888" strokeWidth="1.5"/>
          {/* Load */}
          <rect x="110" y="120" width="60" height="40" rx="4" fill="#1a2a1a" stroke="#47FFC2" strokeWidth="1"/>
          <text x="140" y="144" textAnchor="middle" fill="#47FFC2" fontSize="9" fontFamily="monospace">Load</text>
          <line x1="140" y1="160" x2="140" y2="180" stroke="#888" strokeWidth="1.5"/>
          {/* GND */}
          <line x1="120" y1="180" x2="160" y2="180" stroke="#888" strokeWidth="1.5"/>
          <text x="140" y="195" textAnchor="middle" fill="#888" fontSize="8" fontFamily="monospace">GND</text>
          {/* Pros/cons */}
          <text x="30" y="215" fill="#47FFC2" fontSize="8" fontFamily="monospace">✓ Detects ground faults</text>
          <text x="30" y="230" fill="#47FFC2" fontSize="8" fontFamily="monospace">✓ Maintains load ground</text>
          <text x="30" y="245" fill="#FF6B47" fontSize="8" fontFamily="monospace">✗ High common-mode voltage</text>
          <text x="30" y="260" fill="#FF6B47" fontSize="8" fontFamily="monospace">✗ Needs special sense amp</text>

          {/* Low-side sensing */}
          <rect x="290" y="10" width="260" height="255" rx="8" fill="#12121A" stroke="#FF47A4" strokeWidth="1.5"/>
          <text x="420" y="35" textAnchor="middle" fill="#FF47A4" fontSize="12" fontFamily="monospace" fontWeight="bold">Low-Side Sensing</text>
          {/* Supply */}
          <text x="420" y="60" textAnchor="middle" fill="#FF6B47" fontSize="10" fontFamily="monospace">V+ Supply</text>
          <line x1="420" y1="65" x2="420" y2="80" stroke="#FF6B47" strokeWidth="1.5"/>
          {/* Load */}
          <rect x="390" y="80" width="60" height="40" rx="4" fill="#1a2a1a" stroke="#FF47A4" strokeWidth="1"/>
          <text x="420" y="104" textAnchor="middle" fill="#FF47A4" fontSize="9" fontFamily="monospace">Load</text>
          <line x1="420" y1="120" x2="420" y2="140" stroke="#888" strokeWidth="1.5"/>
          {/* Sense resistor */}
          <rect x="395" y="140" width="50" height="20" rx="3" fill="none" stroke="#E8FF47" strokeWidth="2"/>
          <text x="420" y="154" textAnchor="middle" fill="#E8FF47" fontSize="8" fontFamily="monospace">Rsense</text>
          <line x1="420" y1="160" x2="420" y2="180" stroke="#888" strokeWidth="1.5"/>
          {/* GND */}
          <line x1="400" y1="180" x2="440" y2="180" stroke="#888" strokeWidth="1.5"/>
          <text x="420" y="195" textAnchor="middle" fill="#888" fontSize="8" fontFamily="monospace">GND</text>
          {/* Pros/cons */}
          <text x="310" y="215" fill="#47FFC2" fontSize="8" fontFamily="monospace">✓ Ground-referenced (simple)</text>
          <text x="310" y="230" fill="#47FFC2" fontSize="8" fontFamily="monospace">✓ Low-cost amplification</text>
          <text x="310" y="245" fill="#FF6B47" fontSize="8" fontFamily="monospace">✗ Lifts load ground</text>
          <text x="310" y="260" fill="#FF6B47" fontSize="8" fontFamily="monospace">✗ Can't detect ground faults</text>
        </svg>
      );

      if (type === "cc_cv_charging") return (
        <svg viewBox="0 0 560 300" style={svgStyle} xmlns="http://www.w3.org/2000/svg">
          {/* Title */}
          <text x="280" y="20" textAnchor="middle" fill="#E8FF47" fontSize="13" fontFamily="monospace" fontWeight="bold">Li-ion CC/CV Charging Profile</text>
          {/* Axes */}
          <line x1="60" y1="40" x2="60" y2="220" stroke="#555" strokeWidth="1.5"/>
          <line x1="60" y1="220" x2="480" y2="220" stroke="#555" strokeWidth="1.5"/>
          <text x="490" y="224" fill="#888" fontSize="9" fontFamily="monospace">Time</text>
          {/* Y axis labels */}
          <text x="10" y="65" fill="#47FFC2" fontSize="8" fontFamily="monospace">4.2V</text>
          <text x="10" y="120" fill="#47FFC2" fontSize="8" fontFamily="monospace">3.0V</text>
          <text x="10" y="85" fill="#FF9F47" fontSize="8" fontFamily="monospace">1C</text>
          <text x="10" y="205" fill="#FF9F47" fontSize="8" fontFamily="monospace">C/10</text>
          {/* CC Phase background */}
          <rect x="60" y="40" width="200" height="180" fill="#47FFC233" rx="0"/>
          <text x="160" y="240" textAnchor="middle" fill="#47FFC2" fontSize="10" fontFamily="monospace" fontWeight="bold">CC Phase</text>
          <text x="160" y="253" textAnchor="middle" fill="#666" fontSize="7" fontFamily="monospace">~70-80% capacity</text>
          {/* CV Phase background */}
          <rect x="260" y="40" width="180" height="180" fill="#FF47A433" rx="0"/>
          <text x="350" y="240" textAnchor="middle" fill="#FF47A4" fontSize="10" fontFamily="monospace" fontWeight="bold">CV Phase</text>
          <text x="350" y="253" textAnchor="middle" fill="#666" fontSize="7" fontFamily="monospace">~20-30% capacity</text>
          {/* Phase divider */}
          <line x1="260" y1="40" x2="260" y2="220" stroke="#E8FF47" strokeWidth="1" strokeDasharray="4 3"/>
          {/* Voltage curve (green) - rises during CC, flat during CV */}
          <path d="M60,115 C100,110 150,95 200,75 C230,67 250,62 260,60 L440,60" fill="none" stroke="#47FFC2" strokeWidth="2.5"/>
          <text x="470" y="55" fill="#47FFC2" fontSize="9" fontFamily="monospace">Voltage</text>
          {/* Current curve (orange) - flat during CC, tapers during CV */}
          <path d="M60,80 L260,80 C290,85 320,100 350,130 C380,160 410,185 440,200" fill="none" stroke="#FF9F47" strokeWidth="2.5"/>
          <text x="470" y="205" fill="#FF9F47" fontSize="9" fontFamily="monospace">Current</text>
          {/* Termination line */}
          <line x1="440" y1="195" x2="440" y2="225" stroke="#FF6B47" strokeWidth="1" strokeDasharray="3 2"/>
          <text x="440" y="235" textAnchor="middle" fill="#FF6B47" fontSize="7" fontFamily="monospace">Terminate</text>
          {/* Key info box */}
          <rect x="60" y="262" width="420" height="32" rx="4" fill="#12121A" stroke="#333" strokeWidth="1"/>
          <text x="270" y="282" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">CC: Fixed current charges to 4.2V  →  CV: Fixed 4.2V, current tapers  →  Stop at I &lt; C/10</text>
        </svg>
      );

      return <div style={{ padding: 20, textAlign: "center", color: "#444", fontSize: 12, fontFamily: "monospace" }}>Diagram: {type}</div>;
    };

    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <button onClick={() => setScreen(SCREEN.NOTES)} style={{ background: "none", border: "none", color: "#666", fontFamily: font, fontSize: 12, cursor: "pointer", marginBottom: 20, padding: 0 }}>
            ← Back to notes
          </button>

          <div style={{ marginBottom: 6 }}>
            <span style={{ fontSize: 10, color: n.color, letterSpacing: 2, textTransform: "uppercase", fontWeight: 600 }}>{n.icon} {n.category}</span>
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#E0E0E8", margin: "0 0 20px 0" }}>{n.title}</h2>

          {/* Diagram */}
          <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 10, padding: "16px", marginBottom: 20, overflow: "hidden" }}>
            <DiagramSVG type={n.diagram} />
          </div>

          {/* Content sections */}
          {n.content.map((section, i) => (
            <div key={i} style={{ background: surface, border: `1px solid ${border}`, borderRadius: 8, padding: "14px 16px", marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: n.color, marginBottom: 6 }}>{section.heading}</div>
              <div style={{ fontSize: 12, color: "#999", lineHeight: 1.7 }}>{section.text}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Resources Screen
  if (screen === SCREEN.RESOURCES) {
    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <button onClick={() => setScreen(SCREEN.HOME)} style={{ background: "none", border: "none", color: "#666", fontFamily: font, fontSize: 12, cursor: "pointer", marginBottom: 20, padding: 0 }}>
            ← Back to home
          </button>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 4px 0", background: "linear-gradient(135deg, #E8FF47, #47FFC2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            🔗 Resources
          </h2>
          <p style={{ fontSize: 12, color: "#666", margin: "0 0 24px 0" }}>Books, courses, tools, and interview prep sources</p>

          {RESOURCES.map((section, si) => (
            <div key={si} style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 11, color: "#888", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10, fontWeight: 600 }}>
                {section.category}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {section.items.map((item, ii) => (
                  <a
                    key={ii}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: surface, border: `1px solid ${border}`, borderRadius: 8,
                      padding: "12px 14px", textDecoration: "none",
                      display: "block", transition: "all 0.2s"
                    }}
                  >
                    <div style={{ fontSize: 12, color: "#C0C0CC", fontFamily: font, marginBottom: 2 }}>{item.name}</div>
                    <div style={{ fontSize: 10, color: "#555", fontFamily: font }}>{item.desc}</div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Flashcard Screen
  if (screen === SCREEN.FLASHCARD && flashCards.length > 0) {
    const card = flashCards[flashIdx];
    const cat = CATEGORIES[card.cat];
    const pct = (flashIdx / flashCards.length) * 100;

    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          {/* Back to Menu */}
          <button
            onClick={() => { setScreen(SCREEN.HOME); setSelectedCats([]); }}
            style={{
              background: "none", border: "none", color: "#666", fontFamily: font,
              fontSize: 11, cursor: "pointer", padding: "4px 0", marginBottom: 8,
              display: "flex", alignItems: "center", gap: 4, transition: "color 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#E0E0E8"}
            onMouseLeave={e => e.currentTarget.style.color = "#666"}
          >
            ← Main Menu
          </button>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#666" }}>
              <span style={{ color: cat.color }}>{cat.icon} {cat.name}</span>
            </div>
            <span style={{ fontSize: 12, color: "#888", fontWeight: 600 }}>{flashIdx + 1}/{flashCards.length}</span>
          </div>
          {/* Progress */}
          <div style={{ height: 2, background: border, borderRadius: 1, marginBottom: 20 }}>
            <div style={{ height: "100%", background: "linear-gradient(90deg, #47B8FF, #A47CFF)", borderRadius: 1, width: `${pct}%`, transition: "width 0.3s" }} />
          </div>

          {/* Question */}
          <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 10, padding: "18px 16px", marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: "#47B8FF", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>Interview Question</div>
            <div style={{ fontSize: 14, lineHeight: 1.7, color: "#D0D0DA", fontWeight: 400 }}>{card.q}</div>
          </div>

          {/* User's answer area */}
          {!flashRevealed && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, color: "#666", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6, fontWeight: 600 }}>Your Answer</div>
              <textarea
                ref={textareaRef}
                value={flashNote}
                onChange={e => setFlashNote(e.target.value)}
                placeholder="Type your answer as if you're in the interview... What would you say?"
                style={{
                  width: "100%", minHeight: 120, padding: "12px 14px",
                  background: "#0D1117", border: `1px solid ${border}`, borderRadius: 8,
                  color: "#C0C0CC", fontFamily: font, fontSize: 12, lineHeight: 1.7,
                  resize: "vertical", outline: "none", boxSizing: "border-box",
                  transition: "border-color 0.2s"
                }}
                onFocus={e => e.target.style.borderColor = "#47B8FF44"}
                onBlur={e => e.target.style.borderColor = border}
              />
              <div style={{ fontSize: 10, color: "#444", marginTop: 4, textAlign: "right" }}>
                {flashNote.length > 0 ? `${flashNote.split(/\s+/).filter(Boolean).length} words` : ""}
              </div>
            </div>
          )}

          {/* Reveal button */}
          {!flashRevealed && (
            <button
              onClick={() => setFlashRevealed(true)}
              style={{
                width: "100%", padding: 14, borderRadius: 8, border: "none",
                background: flashNote.trim().length > 0 ? "linear-gradient(135deg, #47B8FF, #A47CFF)" : "#1E1E2E",
                color: flashNote.trim().length > 0 ? "#0A0A0F" : "#666",
                fontFamily: font, fontSize: 12, fontWeight: 700, cursor: "pointer",
                letterSpacing: 1, textTransform: "uppercase", transition: "all 0.3s"
              }}
            >
              {flashNote.trim().length > 0 ? "Reveal Model Answer" : "Skip — Show Answer"}
            </button>
          )}

          {/* Revealed answer + comparison */}
          {flashRevealed && (
            <div style={{ animation: "fadeIn 0.3s ease" }}>
              {/* User's note (if they wrote one) */}
              {flashNote.trim().length > 0 && (
                <div style={{ background: "#0D1117", border: `1px solid #47B8FF33`, borderRadius: 8, padding: "14px 16px", marginBottom: 10 }}>
                  <div style={{ fontSize: 10, color: "#47B8FF", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6, fontWeight: 600 }}>Your Answer</div>
                  <div style={{ fontSize: 12, color: "#999", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{flashNote}</div>
                </div>
              )}

              {/* Model answer */}
              <div style={{ background: "#0D1117", border: `1px solid #47FFC233`, borderRadius: 8, padding: "14px 16px", marginBottom: 16 }}>
                <div style={{ fontSize: 10, color: "#47FFC2", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6, fontWeight: 600 }}>Model Answer</div>
                <div style={{ fontSize: 12, color: "#C0C0CC", lineHeight: 1.7 }}>{card.answer}</div>
              </div>

              {/* Self-assessment */}
              <div style={{ fontSize: 10, color: "#666", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>How'd you do?</div>
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                {[
                  { label: "Nailed It", emoji: "✅", color: "#47FFC2", value: "good" },
                  { label: "Partial", emoji: "🟡", color: "#FFD447", value: "partial" },
                  { label: "Missed It", emoji: "❌", color: "#FF4747", value: "missed" },
                ].map(r => (
                  <button
                    key={r.value}
                    onClick={() => {
                      setFlashResults(prev => [...prev, { q: card.q, userNote: flashNote, answer: card.answer, rating: r.value, cat: card.cat }]);
                      if (flashIdx + 1 >= flashCards.length) {
                        setScreen(SCREEN.FLASH_REVIEW);
                      } else {
                        setFlashIdx(flashIdx + 1);
                        setFlashRevealed(false);
                        setFlashNote("");
                      }
                    }}
                    style={{
                      flex: 1, padding: "12px 8px", borderRadius: 6, border: "none",
                      background: surface, color: r.color,
                      fontFamily: font, fontSize: 11, fontWeight: 700, cursor: "pointer",
                      transition: "all 0.2s", textAlign: "center"
                    }}
                  >
                    {r.emoji} {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      </div>
    );
  }

  // Flashcard Review Screen
  if (screen === SCREEN.FLASH_REVIEW) {
    const good = flashResults.filter(r => r.rating === "good").length;
    const partial = flashResults.filter(r => r.rating === "partial").length;
    const missed = flashResults.filter(r => r.rating === "missed").length;
    const total = flashResults.length;
    const pct = total > 0 ? Math.round((good / total) * 100) : 0;

    return (
      <div style={{ minHeight: "100vh", background: bg, color: "#E0E0E8", fontFamily: font, padding: "24px 16px" }}>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          {/* Score */}
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ fontSize: 13, color: "#47B8FF", letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>Flashcard Results</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 24, marginBottom: 12 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#47FFC2" }}>{good}</div>
                <div style={{ fontSize: 10, color: "#666" }}>Nailed</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#FFD447" }}>{partial}</div>
                <div style={{ fontSize: 10, color: "#666" }}>Partial</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#FF4747" }}>{missed}</div>
                <div style={{ fontSize: 10, color: "#666" }}>Missed</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: "#888" }}>{good} / {total} confident answers ({pct}%)</div>
          </div>

          {/* Review cards */}
          <div style={{ fontSize: 11, color: "#666", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10, fontWeight: 600 }}>Review All Cards</div>
          {flashResults.map((r, i) => {
            const rColor = r.rating === "good" ? "#47FFC2" : r.rating === "partial" ? "#FFD447" : "#FF4747";
            const rEmoji = r.rating === "good" ? "✅" : r.rating === "partial" ? "🟡" : "❌";
            const cat = CATEGORIES[r.cat];
            const expanded = !!flashExpanded[i];
            return (
              <div key={i} style={{ background: surface, border: `1px solid ${rColor}22`, borderRadius: 8, marginBottom: 8, overflow: "hidden" }}>
                <button
                  onClick={() => setFlashExpanded(prev => ({...prev, [i]: !prev[i]}))}
                  style={{
                    width: "100%", padding: "12px 14px", background: "transparent", border: "none",
                    cursor: "pointer", textAlign: "left", fontFamily: font,
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10, color: cat?.color || "#888", marginBottom: 2 }}>{cat?.icon} {cat?.name}</div>
                    <div style={{ fontSize: 11, color: "#C0C0CC", lineHeight: 1.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.q}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 12, flexShrink: 0 }}>
                    <span style={{ fontSize: 11, color: rColor }}>{rEmoji}</span>
                    <span style={{ fontSize: 10, color: "#555" }}>{expanded ? "▲" : "▼"}</span>
                  </div>
                </button>
                {expanded && (
                  <div style={{ padding: "0 14px 14px 14px", animation: "fadeIn 0.2s ease" }}>
                    {r.userNote.trim().length > 0 && (
                      <div style={{ background: "#0D1117", borderRadius: 6, padding: "10px 12px", marginBottom: 8 }}>
                        <div style={{ fontSize: 9, color: "#47B8FF", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4, fontWeight: 600 }}>Your Answer</div>
                        <div style={{ fontSize: 11, color: "#888", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{r.userNote}</div>
                      </div>
                    )}
                    <div style={{ background: "#0D1117", borderRadius: 6, padding: "10px 12px" }}>
                      <div style={{ fontSize: 9, color: "#47FFC2", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4, fontWeight: 600 }}>Model Answer</div>
                      <div style={{ fontSize: 11, color: "#999", lineHeight: 1.6 }}>{r.answer}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Actions */}
          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button
              onClick={() => { setScreen(SCREEN.HOME); setSelectedCats([]); }}
              style={{ flex: 1, padding: 13, background: "linear-gradient(135deg, #47B8FF, #A47CFF)", color: "#0A0A0F", border: "none", borderRadius: 8, fontFamily: font, fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: 1, textTransform: "uppercase" }}
            >
              New Session
            </button>
          </div>
        </div>
        <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      </div>
    );
  }

  return null;
}