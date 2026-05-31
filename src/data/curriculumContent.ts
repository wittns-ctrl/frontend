import type { GradeLevel } from "./learningCatalog";

export type CurriculumTopic = {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  gradeLevels: GradeLevel[];
  exploreLabel: string;
  tags: string[];
};

export type CurriculumBook = {
  id: string;
  subjectId: string;
  title: string;
  author: string;
  summary: string;
  chapters: string[];
  gradeLevels: GradeLevel[];
};

export type InternationalUnit = {
  id: string;
  subjectId: string;
  title: string;
  standard: string;
  overview: string;
  objectives: string[];
};

export const CURRICULUM_TOPICS: CurriculumTopic[] = [
  {
    id: "topic-linear-eq",
    subjectId: "math",
    title: "Linear equations & inequalities",
    description: "Solve one-variable equations, graph lines, and interpret slope-intercept form.",
    gradeLevels: ["Grade 8", "Grade 9", "Grade 10"],
    exploreLabel: "Khan Academy — Linear equations",
    tags: ["algebra", "equations"],
  },
  {
    id: "topic-quadratics",
    subjectId: "math",
    title: "Quadratic functions",
    description: "Factoring, completing the square, and the quadratic formula.",
    gradeLevels: ["Grade 10", "Grade 11"],
    exploreLabel: "OpenStax — Quadratic functions",
    tags: ["algebra", "functions"],
  },
  {
    id: "topic-kinematics",
    subjectId: "physics",
    title: "Kinematics",
    description: "Displacement, velocity, acceleration, and motion graphs.",
    gradeLevels: ["Grade 10", "Grade 11"],
    exploreLabel: "Physics Classroom — 1D Kinematics",
    tags: ["mechanics", "motion"],
  },
  {
    id: "topic-forces",
    subjectId: "physics",
    title: "Forces & Newton's laws",
    description: "Free-body diagrams, friction, and net force problems.",
    gradeLevels: ["Grade 11", "Grade 12"],
    exploreLabel: "BBC Bitesize — Forces",
    tags: ["mechanics", "newton"],
  },
  {
    id: "topic-cell-membrane",
    subjectId: "biology",
    title: "Cell membrane transport",
    description: "Diffusion, osmosis, active transport, and membrane structure.",
    gradeLevels: ["Grade 9", "Grade 10"],
    exploreLabel: "Nature Scitable — Membrane transport",
    tags: ["cells", "physiology"],
  },
  {
    id: "topic-mitosis",
    subjectId: "biology",
    title: "Cell division (mitosis & meiosis)",
    description: "Phases of mitosis, comparison with meiosis, and genetic variation.",
    gradeLevels: ["Grade 10", "Grade 11"],
    exploreLabel: "NIH — Cell division",
    tags: ["cells", "genetics"],
  },
  {
    id: "topic-stoichiometry",
    subjectId: "chemistry",
    title: "Stoichiometry",
    description: "Mole ratios, limiting reactants, and percent yield.",
    gradeLevels: ["Grade 10", "Grade 11"],
    exploreLabel: "ChemLibreTexts — Stoichiometry",
    tags: ["reactions", "moles"],
  },
  {
    id: "topic-organic-func",
    subjectId: "chemistry",
    title: "Functional groups",
    description: "Alcohols, aldehydes, ketones, and naming conventions.",
    gradeLevels: ["Grade 11", "Grade 12"],
    exploreLabel: "Royal Society of Chemistry — Organic basics",
    tags: ["organic"],
  },
  {
    id: "topic-literary-devices",
    subjectId: "english",
    title: "Literary devices in poetry",
    description: "Metaphor, simile, imagery, tone, and structure analysis.",
    gradeLevels: ["Grade 10", "Grade 11"],
    exploreLabel: "Poetry Foundation — Glossary",
    tags: ["poetry", "analysis"],
  },
  {
    id: "topic-python-loops",
    subjectId: "cs",
    title: "Loops & iteration",
    description: "for and while loops, nested iteration, and common patterns.",
    gradeLevels: ["Grade 9", "Grade 10"],
    exploreLabel: "Python.org — Control flow",
    tags: ["programming", "python"],
  },
  {
    id: "topic-ww2-causes",
    subjectId: "history",
    title: "Causes of World War II",
    description: "Treaty of Versailles, appeasement, and rise of totalitarian regimes.",
    gradeLevels: ["Grade 11", "Grade 12"],
    exploreLabel: "Britannica — WWII origins",
    tags: ["war", "20th century"],
  },
];

export const CURRICULUM_BOOKS: CurriculumBook[] = [
  {
    id: "book-math-foundations",
    subjectId: "math",
    title: "Mathematics: Core Foundations",
    author: "National Curriculum Press",
    summary: "Algebra, geometry, and statistics aligned to national syllabus.",
    chapters: ["Number systems", "Algebraic expressions", "Linear equations", "Geometry basics", "Statistics intro"],
    gradeLevels: ["Grade 7", "Grade 8", "Grade 9"],
  },
  {
    id: "book-physics-principles",
    subjectId: "physics",
    title: "Principles of Physics",
    author: "Dr. A. Mukamana",
    summary: "Mechanics, waves, and energy for upper secondary.",
    chapters: ["Measurement", "Kinematics", "Dynamics", "Work & energy", "Waves"],
    gradeLevels: ["Grade 10", "Grade 11", "Grade 12"],
  },
  {
    id: "book-biology-life",
    subjectId: "biology",
    title: "Life Sciences: Cells to Ecosystems",
    author: "East Africa Science Series",
    summary: "Cell biology, genetics, and ecology.",
    chapters: ["Cell structure", "Transport", "Genetics", "Evolution", "Ecology"],
    gradeLevels: ["Grade 9", "Grade 10", "Grade 11"],
  },
  {
    id: "book-chem-essentials",
    subjectId: "chemistry",
    title: "Chemistry Essentials",
    author: "STEM Curriculum Board",
    summary: "Atomic structure through organic chemistry.",
    chapters: ["Atoms & periodic table", "Bonding", "Reactions", "Acids & bases", "Organic intro"],
    gradeLevels: ["Grade 10", "Grade 11", "Grade 12"],
  },
  {
    id: "book-english-lit",
    subjectId: "english",
    title: "Literature & Language Skills",
    author: "Grace Niyonsaba (ed.)",
    summary: "Reading, writing, and critical analysis.",
    chapters: ["Comprehension", "Essay writing", "Poetry", "Drama", "Exam techniques"],
    gradeLevels: ["Grade 10", "Grade 11"],
  },
  {
    id: "book-cs-python",
    subjectId: "cs",
    title: "Python Programming for Schools",
    author: "Eric Habimana",
    summary: "Introductory programming with projects.",
    chapters: ["Variables & types", "Control flow", "Functions", "Lists & dicts", "Simple projects"],
    gradeLevels: ["Grade 9", "Grade 10"],
  },
  {
    id: "book-history-modern",
    subjectId: "history",
    title: "Modern World History",
    author: "Historical Studies Institute",
    summary: "20th century conflicts and global change.",
    chapters: ["WWI aftermath", "Interwar period", "WWII", "Cold War", "Decolonization"],
    gradeLevels: ["Grade 11", "Grade 12"],
  },
];

export const INTERNATIONAL_UNITS: InternationalUnit[] = [
  {
    id: "intl-math-algebra",
    subjectId: "math",
    title: "Algebra & functions (IB MYP)",
    standard: "IB / Cambridge",
    overview: "International approach to expressions, equations, and function notation.",
    objectives: ["Manipulate algebraic expressions", "Solve linear and quadratic equations", "Interpret graphs"],
  },
  {
    id: "intl-physics-mechanics",
    subjectId: "physics",
    title: "Mechanics (IGCSE Physics)",
    standard: "Cambridge IGCSE",
    overview: "Motion, forces, and energy in SI units with exam-style problem solving.",
    objectives: ["Use kinematic equations", "Draw and interpret force diagrams", "Apply conservation of energy"],
  },
  {
    id: "intl-bio-cells",
    subjectId: "biology",
    title: "Cell biology (AP Biology)",
    standard: "College Board AP",
    overview: "Organelles, membrane transport, and cellular processes.",
    objectives: ["Compare prokaryotic and eukaryotic cells", "Explain transport mechanisms", "Relate structure to function"],
  },
  {
    id: "intl-chem-stoich",
    subjectId: "chemistry",
    title: "Stoichiometry (IB DP)",
    standard: "IB Diploma",
    overview: "Mole concept, limiting reactants, and solution chemistry.",
    objectives: ["Perform mole calculations", "Determine limiting reactants", "Calculate concentrations"],
  },
  {
    id: "intl-english-analysis",
    subjectId: "english",
    title: "Textual analysis (IB Lang & Lit)",
    standard: "IB Diploma",
    overview: "Global literature analysis with comparative frameworks.",
    objectives: ["Identify authorial choices", "Analyze tone and structure", "Write comparative essays"],
  },
  {
    id: "intl-cs-algorithms",
    subjectId: "cs",
    title: "Algorithms & programming (CS50)",
    standard: "Harvard CS50 / international",
    overview: "Computational thinking, pseudocode, and Python fundamentals.",
    objectives: ["Design algorithms", "Implement basic programs", "Analyze time complexity informally"],
  },
  {
    id: "intl-history-global",
    subjectId: "history",
    title: "20th century world history (AP)",
    standard: "College Board AP",
    overview: "Global conflicts, ideologies, and decolonization.",
    objectives: ["Analyze primary sources", "Compare regional impacts", "Construct historical arguments"],
  },
];

export function getTopicsForSubject(subjectId: string, gradeLevel?: GradeLevel) {
  return CURRICULUM_TOPICS.filter((t) => {
    if (t.subjectId !== subjectId) return false;
    if (gradeLevel && !t.gradeLevels.includes(gradeLevel)) return false;
    return true;
  });
}

export function getBooksForSubject(subjectId: string, gradeLevel?: GradeLevel) {
  return CURRICULUM_BOOKS.filter((b) => {
    if (b.subjectId !== subjectId) return false;
    if (gradeLevel && !b.gradeLevels.includes(gradeLevel)) return false;
    return true;
  });
}

export function getInternationalUnitsForSubject(subjectId: string) {
  return INTERNATIONAL_UNITS.filter((u) => u.subjectId === subjectId);
}

export function getTopicById(id: string) {
  return CURRICULUM_TOPICS.find((t) => t.id === id);
}

export function getBookById(id: string) {
  return CURRICULUM_BOOKS.find((b) => b.id === id);
}
