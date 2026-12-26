import { q, type BankQuestion } from "./types";

export const chemistryBank: BankQuestion[] = [
  q("What is the atomic number of carbon?", ["4", "6", "8", "12"], 1, "Carbon has 6 protons in its nucleus, so its atomic number is 6.", "Easy"),
  q("What is the pH of a neutral aqueous solution at 25°C?", ["0", "7", "14", "1"], 1, "At 25°C, pure water has equal concentrations of H⁺ and OH⁻ ions, giving a pH of 7.", "Easy"),
  q("What is the chemical formula of common salt?", ["KCl", "NaCl", "CaCl₂", "NaHCO₃"], 1, "Common salt is sodium chloride, NaCl. Baking soda is NaHCO₃.", "Easy"),
  q("Which gas is most abundant in the Earth's atmosphere?", ["Oxygen", "Carbon dioxide", "Nitrogen", "Argon"], 2, "Nitrogen makes up about 78% of dry air by volume. Oxygen is about 21%.", "Easy"),
  q("The Avogadro constant is approximately:", ["6.022 × 10²³ mol⁻¹", "3.14 × 10⁸ mol⁻¹", "1.6 × 10⁻¹⁹ mol⁻¹", "9.1 × 10⁻³¹ mol⁻¹"], 0, "One mole of a substance contains 6.022 × 10²³ particles (atoms, molecules or ions).", "Easy"),
  q("Which functional group is present in alcohols?", ["–COOH", "–OH", "–CHO", "–NH₂"], 1, "Alcohols contain the hydroxyl group (–OH). –COOH is a carboxylic acid group.", "Easy"),
  q("Oxidation is best described as the loss of:", ["Protons", "Neutrons", "Electrons", "Heat"], 2, "In redox chemistry, oxidation is the loss of electrons. Reduction is the gain of electrons.", "Easy"),
  q("What is the hybridisation of carbon in methane (CH₄)?", ["sp", "sp²", "sp³", "sp³d"], 2, "Methane has four equivalent C–H bonds arranged tetrahedrally, so carbon is sp³ hybridised.", "Moderate"),
  q("Which of the following is a noble gas?", ["Argon", "Nitrogen", "Chlorine", "Hydrogen"], 0, "Argon belongs to Group 18, the noble gases. It has a stable, filled outer shell.", "Easy"),
  q("What is the IUPAC name of CH₃COOH?", ["Methanoic acid", "Ethanoic acid", "Propanol", "Ethanal"], 1, "CH₃COOH has two carbon atoms, so it is ethanoic acid (commonly called acetic acid).", "Easy"),
  q("Which catalyst is used in the Haber process for ammonia synthesis?", ["Platinum", "Vanadium pentoxide", "Iron", "Nickel"], 2, "Finely divided iron with molybdenum as a promoter is used as the catalyst in the Haber process.", "Moderate"),
  q("How many moles are present in 36 g of water? (Molar mass = 18 g/mol)", ["1", "1.5", "2", "3"], 2, "Number of moles = mass / molar mass = 36 / 18 = 2 moles.", "Easy"),
  q("Isotopes of an element differ in the number of:", ["Protons", "Electrons", "Neutrons", "Orbitals"], 2, "Isotopes have the same number of protons and electrons but different numbers of neutrons.", "Moderate"),
];

export const biologyBank: BankQuestion[] = [
  q("Which organelle is called the powerhouse of the cell?", ["Ribosome", "Mitochondrion", "Golgi apparatus", "Nucleus"], 1, "Mitochondria produce most of the cell's ATP through cellular respiration, so they are called the powerhouse of the cell.", "Easy"),
  q("Which pigment carries out photosynthesis in plants?", ["Haemoglobin", "Chlorophyll", "Melanin", "Carotene"], 1, "Chlorophyll is the green pigment in chloroplasts that absorbs light energy for photosynthesis.", "Easy"),
  q("What is the basic unit of heredity?", ["Gene", "Cell", "Tissue", "Enzyme"], 0, "A gene is a segment of DNA that carries the instructions for a trait, and it is the basic unit of heredity.", "Easy"),
  q("Which organ secretes insulin in the human body?", ["Liver", "Pancreas", "Kidney", "Thyroid"], 1, "Insulin is secreted by the beta cells of the islets of Langerhans in the pancreas.", "Easy"),
  q("Which is the largest gland in the human body?", ["Pancreas", "Liver", "Thyroid", "Pituitary"], 1, "The liver is the largest internal gland in the human body. It produces bile and performs many metabolic functions.", "Easy"),
  q("Who proposed the theory of natural selection?", ["Gregor Mendel", "Charles Darwin", "Louis Pasteur", "Robert Hooke"], 1, "Charles Darwin proposed the theory of natural selection in 'On the Origin of Species' (1859).", "Easy"),
  q("Xylem mainly transports which substances in plants?", ["Food", "Water and minerals", "Hormones", "Gases"], 1, "Xylem carries water and dissolved minerals from the roots to other parts of the plant. Phloem transports food.", "Easy"),
  q("How many chambers does a normal human heart have?", ["Two", "Three", "Four", "Five"], 2, "The human heart has four chambers: two atria and two ventricles.", "Easy"),
  q("Which vitamin is synthesised in the skin with the help of sunlight?", ["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin K"], 2, "Ultraviolet light helps the skin synthesise vitamin D, which is important for calcium absorption and bone health.", "Easy"),
  q("Where does protein synthesis take place in a cell?", ["Ribosome", "Lysosome", "Vacuole", "Centrosome"], 0, "Ribosomes are the sites of protein synthesis. They may be free in the cytoplasm or attached to endoplasmic reticulum.", "Easy"),
  q("What is the genetic material in most living organisms?", ["RNA", "DNA", "Protein", "Lipid"], 1, "DNA (deoxyribonucleic acid) is the genetic material in most organisms. Some viruses use RNA.", "Easy"),
  q("Where are red blood cells produced in the human body?", ["Liver", "Bone marrow", "Spleen", "Kidneys"], 1, "Red blood cells are produced in the red bone marrow through a process called erythropoiesis.", "Easy"),
  q("In which part of a plant cell does photosynthesis mainly occur?", ["Mitochondria", "Chloroplast", "Ribosome", "Nucleus"], 1, "Chloroplasts contain chlorophyll and are the main sites of photosynthesis.", "Easy"),
];

export const computerBank: BankQuestion[] = [
  q("What does CPU stand for?", ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Processing Unit"], 0, "CPU stands for Central Processing Unit. It is often called the brain of the computer.", "Easy"),
  q("What is the binary representation of the decimal number 10?", ["1010", "1100", "1001", "1110"], 0, "10 = 8 + 2 = 2³ + 2¹, so in binary it is 1010.", "Easy"),
  q("Which of the following is volatile memory?", ["ROM", "RAM", "Hard disk", "Flash drive"], 1, "RAM is volatile memory: its contents are lost when the power is turned off. ROM and storage devices are non-volatile.", "Easy"),
  q("What does URL stand for?", ["Uniform Resource Locator", "Universal Reference Link", "Unified Routing Layer", "User Registered Location"], 0, "URL stands for Uniform Resource Locator. It gives the address of a resource on the web.", "Easy"),
  q("What is the time complexity of binary search on a sorted array of n elements?", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], 1, "Binary search halves the search range at every step, so it takes O(log n) time.", "Easy"),
  q("Which data structure follows the Last In, First Out (LIFO) order?", ["Queue", "Stack", "Linked list", "Graph"], 1, "A stack follows LIFO: the last element pushed is the first one popped. A queue follows FIFO.", "Easy"),
  q("One byte is equal to how many bits?", ["4", "8", "16", "32"], 1, "One byte consists of 8 bits.", "Easy"),
  q("Which protocol is used to send email?", ["HTTP", "SMTP", "FTP", "ARP"], 1, "SMTP (Simple Mail Transfer Protocol) is used to send email. HTTP is for web pages and FTP is for file transfer.", "Moderate"),
  q("Who is known as the Father of the Computer?", ["Alan Turing", "Charles Babbage", "John von Neumann", "Tim Berners-Lee"], 1, "Charles Babbage designed the Analytical Engine and is known as the Father of the Computer.", "Easy"),
  q("Which SQL command is used to retrieve data from a table?", ["INSERT", "UPDATE", "SELECT", "DELETE"], 2, "SELECT is used to query and retrieve rows from one or more tables in SQL.", "Easy"),
  q("What is the worst-case time complexity of quicksort?", ["O(n log n)", "O(n²)", "O(log n)", "O(n)"], 1, "Quicksort takes O(n²) time in the worst case, for example when the pivot is always the smallest or largest element.", "Moderate"),
  q("In object-oriented programming, wrapping data and methods into a single unit is called:", ["Inheritance", "Encapsulation", "Polymorphism", "Abstraction"], 1, "Encapsulation binds data and the methods that operate on it into one unit, usually a class.", "Easy"),
  q("What is the size of an IPv4 address?", ["16 bits", "32 bits", "64 bits", "128 bits"], 1, "An IPv4 address is 32 bits long, written as four decimal octets such as 192.168.1.1.", "Moderate"),
  q("Which data structure follows First In, First Out (FIFO)?", ["Stack", "Queue", "Tree", "Heap"], 1, "A queue follows FIFO: the first element inserted is the first one removed.", "Easy"),
  q("Which of the following is an operating system?", ["Oracle", "Linux", "Python", "MySQL"], 1, "Linux is an operating system. Oracle and MySQL are databases and Python is a programming language.", "Easy"),
];
