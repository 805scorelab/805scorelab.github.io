// Schools and master's programs for /universities/. Every figure was read on the school's own page on the CHECKED date.
// To update: open the url of the program, change the figure, then change CHECKED. `types` match TYPES below.
export const CHECKED = '26 December 2026';
export const TYPES = [['management', 'Management'], ['finance', 'Finance'], ['business-analytics', 'Business analytics'], ['marketing', 'Marketing'], ['mba', 'MBA']];
export const REGIONS = [['uk', 'United Kingdom'], ['europe', 'Continental Europe'], ['us', 'United States'], ['asia', 'Asia']];
const p = (type, name, test, score, length, fee, url) => ({ type, name, test, score, length, fee, url });
export const CITIES = [
  { id: 'london', city: 'London', region: 'uk', schools: [
    { name: 'London Business School', programs: [
      p('management', 'Masters in Management', 'GMAT or GRE required', 'Class average 635. The school suggests at least 555 (its blog, December 2024).', '12 to 16 months', '£54,950, 2027 intake', 'https://www.london.edu/masters-degrees/masters-in-management'),
      p('finance', 'Masters in Financial Analysis', 'GMAT or GRE required, unless you passed CFA Level 1', 'Class average 645. The school suggests at least 595 (its blog, December 2024).', '12 to 16 months', '£54,950, 2027 intake', 'https://www.london.edu/masters-degrees/masters-in-financial-analysis')] },
    { name: 'London School of Economics', programs: [
      p('finance', 'MSc Finance, full-time', 'GMAT or GRE required without a UK undergraduate degree, recommended with one', 'No minimum. The school calls a total in the high 600s competitive, GMAT version not stated.', '10 months', '£53,600, 2027/28', 'https://www.lse.ac.uk/study-at-lse/graduate/msc-finance-full-time'),
      p('finance', 'MSc Finance and Economics', 'GMAT or GRE required without a UK undergraduate degree, recommended with one', 'No minimum. The school calls a total in the high 600s competitive, GMAT version not stated.', '10 months', '£41,900, 2027/28', 'https://www.lse.ac.uk/study-at-lse/graduate/msc-finance-and-economics')] }] },
  { id: 'oxford', city: 'Oxford', region: 'uk', schools: [
    { name: 'Saïd Business School, University of Oxford', programs: [
      p('finance', 'MSc Financial Economics', 'GMAT or GRE required, no waivers', 'Average 698 in the 2024 class. No minimum.', '9 months', '£66,690, 2027/28', 'https://www.sbs.ox.ac.uk/programmes/degrees/msc-financial-economics'),
      p('mba', 'Oxford MBA', 'GMAT or GRE required', 'Class median 635. The school calls 595 or above competitive.', '1 year', '£94,120, 2027/28', 'https://www.sbs.ox.ac.uk/programmes/mbas/oxford-mba')] }] },
  { id: 'cambridge', city: 'Cambridge', region: 'uk', schools: [
    { name: 'Cambridge Judge Business School', programs: [
      p('finance', 'Master of Finance', 'GMAT or GRE optional', 'No figure given. The school asks for 2 years of work experience.', '12 months', '£65,500, 2027/28', 'https://www.jbs.cam.ac.uk/masters-degrees/master-of-finance/faqs/'),
      p('mba', 'Cambridge MBA', 'GMAT, GRE or Executive Assessment required, no waivers', 'Average 690 in the 2026 class, GMAT version not stated', '12 months', '£86,250, September 2027 entry', 'https://www.jbs.cam.ac.uk/masters-degrees/mba/class-profile/')] }] },
  { id: 'paris', city: 'Paris', region: 'europe', schools: [
    { name: 'HEC Paris', place: 'Jouy-en-Josas, near Paris', programs: [
      p('management', 'Master in Management', 'GMAT, GRE or TAGE MAGE required', 'Average 645 to 655. No minimum.', '2 years, with an optional gap year', '€58,970 in total, 2027 intake', 'https://www.hec.edu/en/master-s-programs/master-management/fees-and-financing'),
      p('finance', 'Master in International Finance', 'GMAT, GRE or TAGE MAGE required', 'Class median 715, GMAT version not stated. No minimum.', '', '€48,485, 2027/28', 'https://www.hec.edu/en/master-s-programs/master-international-finance')] },
    { name: 'INSEAD', place: 'Fontainebleau, south of Paris, and Singapore', programs: [
      p('management', 'Master in Management', 'GMAT or GRE required', 'Suggested section scores: Quant 80, Verbal 80, Data Insights 77. No minimum.', '14 months, then a 6-month internship', '€57,870, 2027 intake', 'https://www.insead.edu/master-programmes/master-management'),
      p('mba', 'MBA', 'GMAT or GRE required, no waivers', 'Suggested section scores: Quant 80, Verbal 80, Data Insights 77. No minimum.', '1 year', '€112,603, August 2027 and January 2028 intakes', 'https://www.insead.edu/master-programmes/master-business-administration/financing')] }] },
  { id: 'milan', city: 'Milan', region: 'europe', schools: [
    { name: 'Bocconi University', programs: [
      p('management', 'MSc International Management', 'GMAT, GRE or the Bocconi test required', 'Minimum 485', '2 years', '€19,300 a year, 2027/28', 'https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/application-and-admissions/admissions'),
      p('finance', 'MSc Finance', 'GMAT, GRE or the Bocconi test required', 'Minimum 485', '2 years', '€19,300 a year, 2027/28', 'https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/application-and-admissions/admissions'),
      p('marketing', 'MSc Marketing Management', 'GMAT, GRE or the Bocconi test required', 'Minimum 485', '2 years', '€19,300 a year, 2027/28', 'https://www.unibocconi.it/en/programs/master-science/marketing-management')] }] },
  { id: 'st-gallen', city: 'St.Gallen', region: 'europe', schools: [
    { name: 'University of St.Gallen', programs: [
      p('management', 'Strategy and International Management', 'GMAT or GRE score is part of the application', 'Counts for 20% of the selection. No minimum given.', '3 semesters', 'CHF 3,557.50 a semester, CHF 1,524.50 for Swiss nationals', 'https://www.unisg.ch/en/studying/admission/admission-to-a-masters-programme/strategy-and-international-management/'),
      p('finance', 'Banking and Finance', 'GMAT or GRE required, optional with a bachelor from a Swiss university', 'Counts for 30% of the selection. No minimum given.', '', 'CHF 3,557.50 a semester, CHF 1,524.50 for Swiss nationals', 'https://www.unisg.ch/en/studying/admission/admission-to-a-masters-programme/banking-and-finance/')] }] },
  { id: 'barcelona', city: 'Barcelona', region: 'europe', schools: [
    { name: 'Esade', programs: [
      p('management', 'MSc International Management', 'GMAT, GRE or the Esade test required', 'Average about 615', '1 year', '€39,000, 2027/28', 'https://www.esade.edu/master-of-science/en/program/masters-in-international-management/admissions'),
      p('finance', 'MSc Finance', 'GMAT, GRE or the Esade test required', 'Average about 615', '1 year', '€39,000, 2027/28', 'https://www.esade.edu/master-of-science/en/program/masters-in-finance/admissions'),
      p('marketing', 'MSc Marketing Management', 'GMAT, GRE or the Esade test required', 'Average about 615 across the MSc programs', '1 year', '€39,000, 2027/28', 'https://www.esade.edu/master-of-science/en/admissions'),
      p('business-analytics', 'MSc Business Analytics', 'GMAT, GRE or the Esade test required', 'Average about 615 across the MSc programs', '1 year', '€39,000, 2027/28', 'https://www.esade.edu/master-of-science/en/admissions')] }] },
  { id: 'madrid', city: 'Madrid', region: 'europe', schools: [
    { name: 'IE Business School', programs: [
      p('management', 'Master in Management', 'GMAT, GRE or the IE test required', 'No figure given', '15 months', '€52,500 for September, €50,000 for January', 'https://www.ie.edu/business-school/programs/masters/master-in-management/admissions-fees/'),
      p('finance', 'Master in Finance', 'GMAT, GRE, CFA Level I or CAIA Level I required', 'Recommended range 605 to 755', '10 months', '€43,500 for September, €42,000 for April', 'https://www.ie.edu/business-school/programs/masters/master-in-finance/admissions-fees/')] }] },
  { id: 'rotterdam', city: 'Rotterdam', region: 'europe', schools: [
    { name: 'Rotterdam School of Management', programs: [
      p('management', 'MSc International Management / CEMS', 'Required for most degrees from outside the Netherlands. Dutch degrees use grades instead.', 'Minimum 565. The lowest score admitted in 2026 was 635.', '18 months', 'About €42,000, or €4,157 for EEA students, 2027/28', 'https://www.rsm.nl/education/master/msc-programmes/msc-international-management-cems/'),
      p('finance', 'MSc Finance & Investments', 'Required for most degrees from outside the Netherlands. Dutch degrees use grades instead.', 'Minimum 565', '12 months', '€28,000, or €2,771 for EEA students, 2027/28', 'https://www.rsm.nl/education/master/msc-programmes/msc-finance-investments/')] }] },
  { id: 'boston', city: 'Boston', region: 'us', schools: [
    { name: 'MIT Sloan', place: 'Cambridge, Massachusetts, next to Boston', programs: [
      p('finance', 'Master of Finance', 'GMAT or GRE optional', 'No minimum', '12 or 18 months', '$96,884 or $133,007, 2026/27', 'https://mitsloan.mit.edu/mfin/admissions/tuition-and-financial-aid'),
      p('business-analytics', 'Master of Business Analytics', 'GMAT or GRE optional', 'No minimum', '12 months', '$96,884, 2026/27', 'https://mitsloan.mit.edu/master-of-business-analytics/admissions/tuition-and-financial-aid')] }] },
  { id: 'boston', city: 'Boston', region: 'us', schools: [
    { name: 'Harvard Business School', programs: [
      p('mba', 'MBA', 'GMAT or GRE required', 'Class median 685, middle 80% from 645 to 735, class of 2028', '2 years', '$84,760 for the first year, 2026/27', 'https://www.hbs.edu/mba/admissions/class-profile')] }] },
  { id: 'new-york', city: 'New York', region: 'us', schools: [
    { name: 'Columbia Business School', programs: [
      p('mba', 'Full-time MBA', 'GMAT, GRE or Executive Assessment required, no waivers', 'We found no current figure on the school\'s pages', '4 semesters', '', 'https://academics.business.columbia.edu/admissions/mba/application-requirements')] },
    { name: 'NYU Stern', programs: [
      p('mba', 'Full-time MBA', 'GMAT, GRE or another accepted test required, waiver possible', 'Average 676, middle 80% from 635 to 725, class of 2028', '2 years', '$92,658 for the first year, 2026/27', 'https://www.stern.nyu.edu/programs-admissions/full-time-mba/community/class-profile')] }] },
  { id: 'durham', city: 'Durham, North Carolina', region: 'us', schools: [
    { name: 'Fuqua School of Business, Duke University', programs: [
      p('management', 'Master of Management Studies', 'GMAT or GRE required, waiver possible', 'Middle 80% from 525 to 695, class of 2027', '10 months', '$69,900, July 2026 start', 'https://www.fuqua.duke.edu/programs/duke-mms/class-profile'),
      p('mba', 'Daytime MBA', 'GMAT, GRE or Executive Assessment', 'Middle 80% from 605 to 715, class of 2028. No minimum.', '2 years', '$83,700 a year, 2026/27', 'https://www.fuqua.duke.edu/programs/daytime-mba/class-profile')] }] },
  { id: 'singapore', city: 'Singapore', region: 'asia', schools: [
    { name: 'NUS Business School', programs: [
      p('management', 'MSc in Management', 'GMAT or GRE optional', 'If you send a score, the school generally expects about 700 on the older GMAT', '12 months', 'S$61,803 with tax, 2027/28', 'https://mim.nus.edu.sg/fees-finances/programme-fees/'),
      p('mba', 'NUS MBA', 'GMAT, GRE or Executive Assessment required, waiver possible from 4 years of work', 'Average 615', '12 to 17 months', 'S$106,849.76 with tax, August 2027 intake', 'https://mba.nus.edu.sg/admissions-and-funding/')] }] },
];

// Photos in assets/img/uni/, one per school, from Wikimedia Commons under licenses that allow commercial use.
// The page prints these credits, as the licenses ask. Each photo was made smaller; the page trims the edges with CSS.
export const PHOTOS = [
  {"id": "lbs", "school": "London Business School", "alt": "The Sammy Ofer Centre of London Business School", "w": 1000, "h": 750, "by": "Shadowssettle", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Back_of_the_Sammy_Ofer_Centre_in_the_afternoon,_London_Business_School.jpg", "title": "Back of the Sammy Ofer Centre in the afternoon, London Business School.jpg"},
  {"id": "lse", "school": "London School of Economics", "alt": "The Centre Building at LSE", "w": 1000, "h": 750, "by": "Shadowssettle", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Centre_Building,_LSE_from_LSE_Square.jpg", "title": "Centre Building, LSE from LSE Square.jpg"},
  {"id": "oxford", "school": "Saïd Business School, University of Oxford", "alt": "The Radcliffe Camera at the University of Oxford", "w": 1100, "h": 717, "by": "Tilman2007", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:1099146_I_RADCLIFFE_CAMERA_Oxford_20250617_0012.jpg", "title": "1099146 I RADCLIFFE CAMERA Oxford 20250617 0012.jpg"},
  {"id": "cambridge", "school": "Cambridge Judge Business School", "alt": "Judge Business School in Cambridge", "w": 1000, "h": 750, "by": "CGP Grey", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0", "source": "https://commons.wikimedia.org/wiki/File:2005-07-23_-_United_Kingdom_-_England_-_Cambridge_-_Judge_Institute_of_Management_Studies_4888086530.jpg", "title": "2005-07-23 - United Kingdom - England - Cambridge - Judge Institute of Management Studies 4888086530.jpg"},
  {"id": "hec", "school": "HEC Paris", "alt": "The château on the HEC Paris campus", "w": 1000, "h": 683, "by": "DXR", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Chateau,_HEC_Paris,_Jouy-en-Josas,_South_view_20160501_1.jpg", "title": "Chateau, HEC Paris, Jouy-en-Josas, South view 20160501 1.jpg"},
  {"id": "insead", "school": "INSEAD", "alt": "The business district of Singapore, the city of INSEAD's Asia campus", "w": 1100, "h": 651, "by": "Diego Delso", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Skyline,_Marina_Bay,_Singapur,_2023-08-17,_DD_20.jpg", "title": "Skyline, Marina Bay, Singapur, 2023-08-17, DD 20.jpg"},
  {"id": "bocconi", "school": "Bocconi University", "alt": "The Naviglio Grande canal in Milan, the home city of Bocconi", "w": 1100, "h": 823, "by": "deensel", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0", "source": "https://commons.wikimedia.org/wiki/File:Milan_Naviglio_Grande_at_sunset_HD_01.jpg", "title": "Milan Naviglio Grande at sunset HD 01.jpg"},
  {"id": "st-gallen", "school": "University of St.Gallen", "alt": "The SQUARE building of the University of St.Gallen", "w": 1000, "h": 563, "by": "HSGStGallen", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:HSG_Learning_Center_SQUARE_im_Oktober_2021.jpg", "title": "HSG Learning Center SQUARE im Oktober 2021.jpg"},
  {"id": "esade", "school": "Esade", "alt": "The Arc de Triomf in Barcelona, the home city of Esade", "w": 1100, "h": 822, "by": "C messier", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Arc_de_Triomf%2C_Barcelona_2716.jpg", "title": "Arc de Triomf, Barcelona 2716.jpg"},
  {"id": "ie", "school": "IE Business School", "alt": "The Caleido tower in Madrid, home of IE University", "w": 1000, "h": 750, "by": "FDV", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Caleido-IE-31102022.jpg", "title": "Caleido-IE-31102022.jpg"},
  {"id": "rsm", "school": "Rotterdam School of Management", "alt": "The Erasmus University campus in Rotterdam", "w": 1000, "h": 453, "by": "RSM erasmus", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0", "source": "https://commons.wikimedia.org/wiki/File:Rotterdam_School_of_Management_Erasmus_University_Campus_spring.jpg", "title": "Rotterdam School of Management Erasmus University Campus spring.jpg"},
  {"id": "mit", "school": "MIT Sloan", "alt": "The MIT Sloan building in Cambridge, Massachusetts", "w": 1000, "h": 696, "by": "Kenneth C. Zirkel", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0", "source": "https://commons.wikimedia.org/wiki/File:MIT_Sloan_School_of_Management_(MIT_Building_E62).jpg", "title": "MIT Sloan School of Management (MIT Building E62).jpg"},
  {"id": "harvard", "school": "Harvard Business School", "alt": "Baker Library at Harvard Business School", "w": 1000, "h": 563, "by": "ajay_suresh", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0", "source": "https://commons.wikimedia.org/wiki/File:Harvard_Business_School_-_Baker_Library_(54939977732).jpg", "title": "Harvard Business School - Baker Library (54939977732).jpg"},
  {"id": "columbia", "school": "Columbia Business School", "alt": "Low Library on the main campus of Columbia University", "w": 1000, "h": 600, "by": "King of Hearts", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Columbia_University_New_York_November_2016_002.jpg", "title": "Columbia University New York November 2016 002.jpg"},
  {"id": "nyu", "school": "NYU Stern", "alt": "NYU Stern in Manhattan", "w": 1000, "h": 563, "by": "Ajay Suresh", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0", "source": "https://commons.wikimedia.org/wiki/File:NYU_Stern_School_of_Business_-_Plaza_Level_(48072762417).jpg", "title": "NYU Stern School of Business - Plaza Level (48072762417).jpg"},
  {"id": "duke", "school": "Fuqua School of Business, Duke University", "alt": "Duke Chapel on the campus of Duke University", "w": 1100, "h": 733, "by": "Discover Durham", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0", "source": "https://commons.wikimedia.org/wiki/File:DUKE020_Duke_Chapel_DiscoverDurham.jpg", "title": "DUKE020 Duke Chapel DiscoverDurham.jpg"},
  {"id": "nus", "school": "NUS Business School", "alt": "University Hall at the National University of Singapore", "w": 1000, "h": 670, "by": "alex.ch.", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0", "source": "https://commons.wikimedia.org/wiki/File:University_Hall,_National_University_of_Singapore_-_20070125.jpg", "title": "University Hall, National University of Singapore - 20070125.jpg"},
];
// Photos on the subject tiles that need a credit line or a record of their source. The other tiles and the banner were made for this site.
export const TILE_PHOTOS = [
  { id: 'management', name: 'Management', by: 'Breather', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Chairs_in_a_meeting_room_(Unsplash).jpg', title: 'Chairs in a meeting room (Unsplash).jpg' },
  { id: 'marketing', name: 'Marketing', by: 'Ella Jardim', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Artist%27s_Desk_(Unsplash).jpg', title: "Artist's Desk (Unsplash).jpg" },
];

// Figures that the score slider on the page can compare with: only those that the school gives on the current scale, 205 to 805.
// 'School | program': [kind, from, to]. The build stops if a number is not in the score text above.
export const COMPARE = {
  'London Business School | Masters in Management': ['average', 635], 'London Business School | Masters in Financial Analysis': ['average', 645],
  'Saïd Business School, University of Oxford | Oxford MBA': ['median', 635], 'HEC Paris | Master in Management': ['average', 645, 655],
  'Bocconi University | MSc International Management': ['minimum', 485], 'Bocconi University | MSc Finance': ['minimum', 485], 'Bocconi University | MSc Marketing Management': ['minimum', 485],
  'Esade | MSc International Management': ['average', 615], 'Esade | MSc Finance': ['average', 615], 'Esade | MSc Marketing Management': ['average', 615], 'Esade | MSc Business Analytics': ['average', 615],
  'IE Business School | Master in Finance': ['range', 605, 755],
  'Rotterdam School of Management | MSc International Management / CEMS': ['minimum', 565], 'Rotterdam School of Management | MSc Finance & Investments': ['minimum', 565],
  'Harvard Business School | MBA': ['middle', 645, 735], 'NYU Stern | Full-time MBA': ['middle', 635, 725],
  'Fuqua School of Business, Duke University | Master of Management Studies': ['middle', 525, 695], 'Fuqua School of Business, Duke University | Daytime MBA': ['middle', 605, 715],
  'NUS Business School | NUS MBA': ['average', 615],
};
