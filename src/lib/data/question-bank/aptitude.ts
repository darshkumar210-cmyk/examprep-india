import { q, type BankQuestion } from "./types";

export const quantBank: BankQuestion[] = [
  q("A train 120 m long crosses a pole in 6 seconds. What is its speed in km/h?", ["60 km/h", "72 km/h", "80 km/h", "90 km/h"], 1, "Speed = 120 / 6 = 20 m/s. Multiply by 18/5 to convert to km/h: 20 × 18/5 = 72 km/h.", "Easy"),
  q("Find the simple interest on ₹8,000 at 7.5% per annum for 2 years.", ["₹1,000", "₹1,100", "₹1,200", "₹1,250"], 2, "SI = P × R × T / 100 = 8000 × 7.5 × 2 / 100 = ₹1,200.", "Easy"),
  q("What is the average of the first 10 natural numbers?", ["5", "5.5", "6", "6.5"], 1, "Average = (10 × 11 / 2) / 10 = 55 / 10 = 5.5.", "Easy"),
  q("A shopkeeper buys an item for ₹450 and sells it for ₹540. What is the profit percentage?", ["15%", "18%", "20%", "25%"], 2, "Profit = 540 − 450 = ₹90. Profit % = 90 / 450 × 100 = 20%.", "Easy"),
  q("A can finish a work in 12 days and B in 18 days. How long will they take together?", ["7 1/5 days", "7 1/2 days", "7 days", "6 4/5 days"], 0, "One day's work = 1/12 + 1/18 = 5/36. Time = 36/5 = 7 1/5 days.", "Moderate"),
  q("Find the compound interest on ₹10,000 at 10% per annum for 2 years, compounded annually.", ["₹2,000", "₹2,100", "₹2,200", "₹1,900"], 1, "Amount = 10000 × (1.1)² = ₹12,100. CI = 12,100 − 10,000 = ₹2,100.", "Moderate"),
  q("The present ages of A and B are in the ratio 3:4. After 6 years the ratio becomes 4:5. What is A's present age?", ["18 years", "24 years", "21 years", "15 years"], 0, "Let ages be 3x and 4x. (3x + 6)/(4x + 6) = 4/5 gives 15x + 30 = 16x + 24, so x = 6. A = 3 × 6 = 18 years.", "Moderate"),
  q("A shopkeeper marks his goods 25% above cost price and gives a 10% discount. What is his profit percentage?", ["10%", "12.5%", "15%", "20%"], 1, "Let CP = 100. MP = 125, SP = 125 × 0.9 = 112.5. Profit = 12.5 on 100, so profit = 12.5%.", "Moderate"),
  q("A boat's speed in still water is 10 km/h and the stream flows at 2 km/h. How long does it take to go 24 km downstream?", ["2 hours", "3 hours", "2.4 hours", "1.5 hours"], 0, "Downstream speed = 10 + 2 = 12 km/h. Time = 24 / 12 = 2 hours.", "Easy"),
  q("The sum of the ages of a father and his son is 60 years. Five years ago, the father was four times as old as his son. What is the father's present age?", ["40 years", "50 years", "45 years", "48 years"], 2, "Let the son's present age be x. Then 60 − x − 5 = 4(x − 5), so 55 − x = 4x − 20 and x = 15. The father is 60 − 15 = 45 years old.", "Moderate"),
  q("45 is what percentage of 180?", ["25%", "20%", "30%", "35%"], 0, "Percentage = 45 / 180 × 100 = 25%.", "Easy"),
  q("What is the value of 25% of 480 plus 15% of 200?", ["130", "140", "150", "160"], 2, "25% of 480 = 120 and 15% of 200 = 30. Sum = 150.", "Easy"),
  q("Pipe A fills a tank in 6 hours and pipe B fills it in 8 hours. How long will they take together?", ["3 3/7 hours", "3 1/2 hours", "3 hours", "4 hours"], 0, "Combined rate = 1/6 + 1/8 = 7/24 tank per hour. Time = 24/7 = 3 3/7 hours.", "Moderate"),
  q("Find the HCF of 36, 60 and 84.", ["6", "12", "18", "24"], 1, "36 = 2² × 3², 60 = 2² × 3 × 5, 84 = 2² × 3 × 7. Common factors give HCF = 2² × 3 = 12.", "Easy"),
  q("The marked price of an article is ₹800. Two successive discounts of 10% and 20% are given. What is the selling price?", ["₹576", "₹580", "₹600", "₹568"], 0, "After 10% discount: 800 × 0.9 = 720. After 20% discount: 720 × 0.8 = ₹576.", "Moderate"),
  q("If x + 1/x = 3, what is the value of x² + 1/x²?", ["7", "9", "11", "6"], 0, "Square both sides: (x + 1/x)² = x² + 2 + 1/x² = 9. So x² + 1/x² = 9 − 2 = 7.", "Hard"),
];

export const reasoningBank: BankQuestion[] = [
  q("Find the next number in the series: 2, 6, 12, 20, 30, ?", ["40", "42", "44", "46"], 1, "The differences are 4, 6, 8 and 10. The next difference is 12, so the answer is 30 + 12 = 42.", "Easy"),
  q("Which number is the odd one out: 121, 144, 169, 180, 196?", ["121", "144", "169", "180"], 3, "121, 144, 169 and 196 are perfect squares. 180 is not a perfect square.", "Easy"),
  q("If CAT is coded as 3120 by writing the position of each letter, how is DOG coded?", ["4157", "4156", "4158", "4167"], 0, "D = 4, O = 15, G = 7. Joining the positions gives 4157.", "Moderate"),
  q("Pointing to a photograph, a man says, \"She is the daughter of my grandfather's only son.\" How is the girl related to the man?", ["Daughter", "Sister", "Cousin", "Niece"], 1, "The grandfather's only son is the man's father. The father's daughter is the man's sister.", "Easy"),
  q("Complete the series: AZ, BY, CX, DW, ?", ["EU", "EW", "EV", "FV"], 2, "The first letter moves forward (A, B, C, D, E) and the second moves backward (Z, Y, X, W, V). The next pair is EV.", "Easy"),
  q("Statements: All roses are flowers. Some flowers fade quickly. Conclusions: I. Some roses fade quickly. II. Some flowers are roses.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 1, "From 'All roses are flowers', some flowers are definitely roses, so II follows. The flowers that fade quickly may not be roses, so I does not follow.", "Moderate"),
  q("What is the angle between the hour hand and the minute hand at 3:30?", ["60°", "75°", "90°", "105°"], 1, "At 3:30, the minute hand is at 6 (180°) and the hour hand is at 105°. The angle is 180° − 105° = 75°.", "Moderate"),
  q("Find the missing term: 8 : 9 :: 64 : ?", ["72", "81", "100", "121"], 1, "The second pair is the square of each number in the first pair: 8² = 64 and 9² = 81.", "Easy"),
  q("A is the father of B. B is the sister of C. C is the son of D. How is D related to A?", ["Sister", "Wife", "Mother", "Daughter"], 1, "B and C are siblings, and A is their father. D is the mother of C and B, so D is A's wife.", "Moderate"),
  q("A man walks 5 km north, then 3 km east, then 5 km south. How far and in which direction is he from the starting point?", ["3 km east", "3 km west", "5 km north", "7 km east"], 0, "The north and south movements cancel each other. He is 3 km east of the starting point.", "Easy"),
  q("Find the next letter: J, F, M, A, M, J, J, A, ?", ["S", "O", "N", "D"], 0, "The letters are the first letters of the months from January. After August (A), the next is September (S).", "Moderate"),
  q("Find the next number: 7, 11, 19, 35, ?", ["59", "63", "67", "71"], 2, "The differences are 4, 8 and 16, which double each time. The next difference is 32, so the answer is 35 + 32 = 67.", "Moderate"),
  q("In a row of 40 students, Ravi is 12th from the left. What is his rank from the right?", ["28th", "29th", "30th", "27th"], 1, "Rank from right = total − rank from left + 1 = 40 − 12 + 1 = 29th.", "Easy"),
  q("Statements: Some pens are books. All books are papers. Conclusions: I. Some pens are papers. II. Some papers are books.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "Some pens are books and all books are papers, so some pens are papers (I). All books are papers also means some papers are books (II). Both follow.", "Moderate"),
  q("A standard dice has numbers 1 to 6 and opposite faces add up to 7. If 2 is on the top, which number is at the bottom?", ["4", "5", "6", "3"], 1, "Opposite faces add up to 7. The face opposite 2 is 7 − 2 = 5.", "Easy"),
];
