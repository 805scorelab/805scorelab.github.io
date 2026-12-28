// The five free tricks of The Short Way, the same text as in assets/files/the-short-way-sample.pdf. Used by /tricks/ and the home page.
export const TRICKS = [
 {
  "no": 1,
  "name": "Read the last line first",
  "when": "A long word problem that ends in a short question.",
  "move": "Read the final sentence before anything else. Write down what it asks for, with its unit. Then read the story and take only what you need.",
  "example": "A shop sold 120 lamps in May and 25% more in June. In July it sold 20 fewer than in June. How many more lamps did it sell in July than in May?",
  "long": "Work out June, then July, feel finished at 130, and pick it. The question asked for a difference.",
  "short": "You wrote “July minus May” at the start. June is 150, July is 130, so the answer is 10.",
  "why": "Wrong choices are often correct answers to a question that nobody asked. If you know the target, you do not stop one step early or one step late.",
  "breaks": "Nowhere. It costs five seconds. It matters most when you are tired, which is when you will want to skip it.",
  "q": [
   {
    "id": "sw-1-1",
    "topic": "word-problems",
    "stem": "A box holds red and blue pens in the ratio 3 : 5. There are 40 pens. How many more blue pens than red pens are there?",
    "ch": [
     "5",
     "10",
     "15",
     "24",
     "25"
    ],
    "st": [],
    "a": "B",
    "why": "The target is a difference: 5 − 3 = 2 parts out of 8. One part is 40 ÷ 8 = 5, so the difference is 10. The choices 15 and 25 are the red pens and the blue pens."
   },
   {
    "id": "sw-1-2",
    "topic": "word-problems",
    "stem": "Lena drives 180 km at 60 km per hour and returns the same way at 90 km per hour. How many minutes shorter is the return trip?",
    "ch": [
     "1",
     "2",
     "30",
     "60",
     "120"
    ],
    "st": [],
    "a": "D",
    "why": "The target is a difference in minutes. The trips take 3 hours and 2 hours. The difference is 1 hour, which is 60 minutes."
   }
  ]
 },
 {
  "no": 14,
  "name": "Meet in the middle",
  "when": "Two factors at the same distance from a round number, such as 38 × 42.",
  "move": "Square the middle and subtract the square of the distance. 38 × 42 is 40² − 2² = 1,596.",
  "example": "What is 97 × 103?",
  "long": "Three partial products and a sum.",
  "short": "The middle is 100, the distance is 3. So 10,000 − 9 = 9,991.",
  "why": "This is (a − b)(a + b) = a² − b², used with numbers. It also works in reverse: 51² − 49² = 100 × 2 = 200.",
  "breaks": "The two numbers must have a middle that you can square easily. For 37 × 44 use another way.",
  "q": [
   {
    "id": "sw-14-1",
    "topic": "arithmetic-and-percents",
    "stem": "What is 6.5 × 7.5?",
    "ch": [
     "39.00",
     "42.25",
     "45.50",
     "48.25",
     "48.75"
    ],
    "st": [],
    "a": "E",
    "why": "The middle is 7 and the distance is 0.5. 49 − 0.25 = 48.75."
   },
   {
    "id": "sw-14-2",
    "topic": "arithmetic-and-percents",
    "stem": "What is 1,004² − 996²?",
    "ch": [
     "64",
     "1,600",
     "8,000",
     "16,000",
     "160,000"
    ],
    "st": [],
    "a": "D",
    "why": "The sum is 2,000 and the difference is 8. 2,000 × 8 = 16,000."
   }
  ]
 },
 {
  "no": 51,
  "name": "Balance the seesaw",
  "when": "Two groups or liquids are mixed, and three averages or percents are involved.",
  "move": "Write the two values with the mixture between them. Take the two distances. The amounts are in the reverse ratio of the distances.",
  "example": "How many liters of a 30% solution must be mixed with 12 liters of a 10% solution to get 15%?",
  "long": "0.3x + 1.2 = 0.15(x + 12), then solve.",
  "short": "The distances to 15 are 15 (from 30) and 5 (from 10). So the amounts are 5 : 15 = 1 : 3. With 12 liters of the 10% kind you need 4.",
  "why": "The mixture is a balance point. The heavier side sits closer to it.",
  "breaks": "The larger amount belongs to the value that is nearer to the mixture. If your answer says otherwise, you have the ratio upside down.",
  "q": [
   {
    "id": "sw-51-1",
    "topic": "word-problems",
    "stem": "The average score of the women in a class is 84, and that of the men is 74. The class average is 80. What fraction of the class are women?",
    "ch": [
     "2/5",
     "1/2",
     "3/5",
     "2/3",
     "3/4"
    ],
    "st": [],
    "a": "C",
    "why": "The distances are 4 (women) and 6 (men). The amounts are 6 : 4, so 6/10 = 3/5 are women."
   },
   {
    "id": "sw-51-2",
    "topic": "word-problems",
    "stem": "Nuts at $9 per kg are mixed with raisins at $4 per kg. The mixture costs $6 per kg. How many kg of nuts are in 30 kg of the mixture?",
    "ch": [
     "12",
     "15",
     "18",
     "20",
     "22"
    ],
    "st": [],
    "a": "A",
    "why": "The distances are 3 (nuts) and 2 (raisins). So nuts : raisins = 2 : 3, and 2/5 of 30 is 12."
   }
  ]
 },
 {
  "no": 79,
  "name": "Distrust the easy C",
  "when": "Together, the statements solve the question at first sight.",
  "move": "Stop. If C is obvious in five seconds, ask whether one of the statements could do it alone.",
  "example": "What is the ratio of a to b? (1) 3a = 5b (2) a + b = 16",
  "long": "Two equations and two unknowns, so C.",
  "short": "(1) alone gives a : b = 5 : 3. You never needed the values. The answer is A.",
  "why": "The writers know that people count equations. So they build questions in which two are plenty and one is enough.",
  "breaks": "Sometimes C is right. The test is to look for what the question really wants: a ratio, a sum, a yes or no. If one statement cannot give it, C is fine.",
  "q": [
   {
    "id": "sw-79-1",
    "topic": "data-sufficiency",
    "stem": "If x and y are not 0, what is the value of (3x + 6y)/(x + 2y)?",
    "ch": [],
    "st": [
     "x + 2y = 7",
     "x and y are both positive."
    ],
    "a": "D",
    "why": "The top is 3 times the bottom. The value is 3 as soon as x + 2y is not 0, and each statement makes sure of that. With C you would fall into the trap."
   },
   {
    "id": "sw-79-2",
    "topic": "data-sufficiency",
    "stem": "A shop sells only shirts and hats. Every shirt costs $20 and every hat costs $8. What percent of today’s items were shirts?",
    "ch": [],
    "st": [
     "The shop sold 3 shirts for every 2 hats.",
     "The shop took in $240."
    ],
    "a": "A",
    "why": "(1) says 3 shirts for every 2 hats, so 60%. You do not need any amounts. (2) can be reached in different ways, such as 10 shirts and 5 hats, or 8 and 10."
   }
  ]
 },
 {
  "no": 93,
  "name": "Choose the boring one",
  "when": "“Must be true”, “can be concluded”, “is best supported”.",
  "move": "Look for the weakest, dullest choice. Words such as “some”, “may” and “at least one” are easy to prove. Words such as “all”, “only”, “never” and “best” are hard to prove.",
  "example": "“Every guide speaks French. Some guides are students.” Which follows: (a) some students speak French, or (b) most students speak French?",
  "long": "Both sound possible.",
  "short": "(b) needs a number that you do not have. (a) must be true, since the guides who are students speak French.",
  "why": "You have to defend the choice with nothing but the text. The less it claims, the easier that is.",
  "breaks": "A strong choice can be right if the text is strong. “No tenant may own a dog” supports a strong conclusion about tenants with dogs. Match the strength of the text.",
  "q": [
   {
    "id": "sw-93-1",
    "topic": "critical-reasoning",
    "stem": "All of the apples sold at the market are grown within 20 km of the town. Some of them are grown without pesticides. Apples from the Hale farm, which is 45 km away, are always grown without pesticides.<br>If the statements above are true, which of the following must also be true?",
    "ch": [
     "Most apples at the market are grown with pesticides.",
     "The Hale farm would like to sell at the market.",
     "At least one farm within 20 km of the town grows apples without pesticides.",
     "Apples from the Hale farm are better than those at the market.",
     "Only farms near the town sell apples."
    ],
    "st": [],
    "a": "C",
    "why": "Some market apples are grown without pesticides, and all of them come from within 20 km. So at least one such farm exists. A gives a share that we do not know. B, D and E go beyond the text."
   },
   {
    "id": "sw-93-2",
    "topic": "critical-reasoning",
    "stem": "In 2025 the Lund Theater sold more tickets than in any earlier year, but its income from tickets was lower than in 2024.<br>If the statements above are true, which of the following must also be true?",
    "ch": [
     "The theater lost money in 2025.",
     "The average price paid for a ticket was lower in 2025 than in 2024.",
     "The theater gave more shows in 2025 than in any earlier year.",
     "Fewer people paid the full price in 2025.",
     "The theater will raise its prices in 2026."
    ],
    "st": [],
    "a": "B",
    "why": "More tickets and less income mean less income per ticket. That is the average price. A ignores costs and other income. C, D and E may be true but do not have to be."
   }
  ]
 }
];
