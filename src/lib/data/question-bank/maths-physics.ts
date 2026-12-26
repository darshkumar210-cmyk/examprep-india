import { q, type BankQuestion } from "./types";

export const mathsBank: BankQuestion[] = [
  q("What is the value of sin 30° + cos 60°?", ["0", "1/2", "1", "√3/2"], 2, "sin 30° = 1/2 and cos 60° = 1/2. Their sum is 1.", "Easy"),
  q("If f(x) = 2x + 3, what is f(4)?", ["8", "10", "11", "12"], 2, "Substitute x = 4: f(4) = 2 × 4 + 3 = 8 + 3 = 11.", "Easy"),
  q("What is the derivative of x³ with respect to x?", ["x²", "3x²", "3x³", "x³/3"], 1, "Using the power rule, d/dx (xⁿ) = n·xⁿ⁻¹. So d/dx (x³) = 3x².", "Easy"),
  q("The roots of the equation x² − 5x + 6 = 0 are:", ["1 and 6", "2 and 3", "−2 and −3", "1 and 5"], 1, "Factorise: x² − 5x + 6 = (x − 2)(x − 3) = 0, so x = 2 or x = 3.", "Easy"),
  q("What is the value of lim(x→0) (sin x)/x?", ["0", "1", "∞", "Does not exist"], 1, "A standard limit in calculus: as x approaches 0, (sin x)/x approaches 1 (with x in radians).", "Moderate"),
  q("What is ∫ x dx?", ["x² + C", "x²/2 + C", "2x + C", "1 + C"], 1, "Using ∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C with n = 1 gives x²/2 + C.", "Easy"),
  q("What is the value of log₁₀ 1000?", ["2", "3", "10", "100"], 1, "Since 10³ = 1000, log₁₀ 1000 = 3.", "Easy"),
  q("The area of a circle with radius 7 cm (use π = 22/7) is:", ["44 cm²", "154 cm²", "49 cm²", "308 cm²"], 1, "Area = πr² = (22/7) × 7 × 7 = 22 × 7 = 154 cm².", "Easy"),
  q("If A = {1, 2, 3}, how many subsets does A have?", ["6", "8", "9", "3"], 1, "A set with n elements has 2ⁿ subsets. Here 2³ = 8.", "Easy"),
  q("What is the determinant of the matrix [[2, 1], [3, 4]]?", ["5", "8", "−5", "11"], 0, "For a 2×2 matrix [[a, b], [c, d]], determinant = ad − bc = 2 × 4 − 1 × 3 = 8 − 3 = 5.", "Moderate"),
  q("What is the value of 7! / 5!?", ["12", "42", "21", "35"], 1, "7! / 5! = (7 × 6 × 5!) / 5! = 7 × 6 = 42.", "Easy"),
  q("What is the probability of getting a head in one fair coin toss?", ["1", "1/2", "1/4", "0"], 1, "There are two equally likely outcomes (head, tail) and one favourable outcome, so probability = 1/2.", "Easy"),
  q("The nth term of the arithmetic progression 3, 7, 11, ... is:", ["4n − 1", "4n + 1", "3n + 4", "n + 4"], 0, "First term a = 3 and common difference d = 4. nth term = a + (n − 1)d = 3 + 4n − 4 = 4n − 1.", "Moderate"),
  q("If x + 1/x = 3, what is x² + 1/x²?", ["7", "9", "11", "6"], 0, "(x + 1/x)² = x² + 2 + 1/x² = 9, so x² + 1/x² = 7.", "Hard"),
];

export const physicsBank: BankQuestion[] = [
  q("What is the SI unit of force?", ["Joule", "Newton", "Watt", "Pascal"], 1, "The SI unit of force is the newton (N). One newton is the force needed to accelerate 1 kg at 1 m/s².", "Easy"),
  q("The speed of light in vacuum is approximately:", ["3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s", "3 × 10⁵ m/s"], 1, "Light travels at about 3 × 10⁸ metres per second in vacuum.", "Easy"),
  q("Which of the following is a scalar quantity?", ["Velocity", "Force", "Speed", "Acceleration"], 2, "Speed has magnitude only, so it is a scalar. Velocity, force and acceleration have both magnitude and direction.", "Easy"),
  q("A force acts on a body perpendicular to its displacement. What is the work done?", ["Maximum", "Zero", "Negative", "Infinite"], 1, "Work = F·s·cos θ. For θ = 90°, cos 90° = 0, so the work done is zero.", "Moderate"),
  q("According to Ohm's law, which relation is correct?", ["V = IR", "I = VR", "R = VI", "V = I/R"], 0, "Ohm's law states that V = IR, where V is potential difference, I is current and R is resistance, at constant temperature.", "Easy"),
  q("What is the SI unit of power?", ["Newton", "Joule", "Watt", "Volt"], 2, "Power is work done per unit time. Its SI unit is the watt (W), where 1 W = 1 J/s.", "Easy"),
  q("The acceleration due to gravity near the Earth's surface is about:", ["1.6 m/s²", "6.7 m/s²", "9.8 m/s²", "11.2 m/s²"], 2, "The average value of g near the Earth's surface is about 9.8 m/s².", "Easy"),
  q("A body moving in uniform circular motion has:", ["Constant velocity", "Constant speed", "Zero acceleration", "Changing speed"], 1, "In uniform circular motion the speed is constant, but the velocity changes because the direction changes continuously.", "Moderate"),
  q("Which lens is used to correct myopia (short-sightedness)?", ["Convex lens", "Concave lens", "Cylindrical lens", "Bifocal lens"], 1, "A concave (diverging) lens is used to correct myopia. A convex lens is used for hypermetropia.", "Easy"),
  q("The energy of a photon is given by:", ["E = mc²", "E = hν", "E = ½mv²", "E = VIt"], 1, "The energy of a photon is E = hν, where h is Planck's constant and ν is the frequency of light.", "Moderate"),
  q("The first law of thermodynamics is a statement of the conservation of:", ["Mass", "Momentum", "Energy", "Charge"], 2, "The first law states that energy can be converted from one form to another but cannot be created or destroyed.", "Easy"),
  q("Two 6 Ω resistors are connected in parallel. What is the equivalent resistance?", ["12 Ω", "6 Ω", "3 Ω", "2 Ω"], 2, "For resistors in parallel: 1/R = 1/6 + 1/6 = 2/6 = 1/3, so R = 3 Ω.", "Moderate"),
  q("The SI unit of frequency is:", ["Hertz", "Decibel", "Lumen", "Farad"], 0, "Frequency is the number of cycles per second. Its SI unit is the hertz (Hz).", "Easy"),
  q("Which phenomenon shows that light behaves as a wave?", ["Photoelectric effect", "Interference", "Compton effect", "Blackbody radiation"], 1, "Interference and diffraction are wave phenomena. The photoelectric effect shows the particle nature of light.", "Moderate"),
];
