// Persistent Knowledge Model & Gap Analysis State Service
const STORAGE_KEY = 'studybuddy_knowledge_topics';

export const INITIAL_KNOWLEDGE_TOPICS = [
  {
    id: 'dbms-2pl',
    title: 'Two-Phase Locking (Strict 2PL)',
    domain: 'Database Systems',
    mastery: 38,
    status: 'gap', // gap (<50), fragile (50-79), mastered (80-100)
    questionsAttempted: 14,
    accuracy: '42%',
    examFrequency: 'High (8-12 Marks)',
    misconception: 'Consistently confusing Strict 2PL with basic 2PL; missing the exclusive lock release rule at transaction commit.',
    prerequisites: ['ACID Transactions (88%)', 'Lock Conversion Rules (65%)'],
    lastPracticed: '4 days ago',
    noteTarget: 'active-reading',
    noteTitle: 'DBMS Concurrency & ACID',
    cardsCount: 5,
    recommendedTutorPrompt: 'Explain how Strict 2PL prevents cascading aborts in concurrent database schedules.',
    practiceCards: [
      {
        id: 'p1',
        front: 'What is the core rule that distinguishes Strict 2PL from basic Two-Phase Locking?',
        back: 'In Strict 2PL, ALL exclusive (write) locks acquired by a transaction must be held until the transaction explicitly COMMITS or ABORTS, whereas basic 2PL allows releasing locks during the shrinking phase before commit.',
        hint: 'Focus on when exclusive write locks are permitted to be released.'
      },
      {
        id: 'p2',
        front: 'Why does Strict 2PL eliminate cascading rollbacks (cascading aborts)?',
        back: 'Because other transactions cannot read uncommitted dirty data written by transaction T until T commits. Since no dirty reads can occur, if T aborts, no other active transaction has read its intermediate changes.',
        hint: 'Consider what prevents another transaction from reading uncommitted values.'
      },
      {
        id: 'p3',
        front: 'What is the "Lock Point" of a transaction under Two-Phase Locking protocols?',
        back: 'The Lock Point is the exact instantaneous moment when the transaction has acquired the final lock it requires (the boundary between the Growing Phase and the Shrinking Phase).',
        hint: 'The peak of the growing phase.'
      },
      {
        id: 'p4',
        front: 'Does Strict Two-Phase Locking (Strict 2PL) prevent deadlocks? Why or why not?',
        back: 'NO. Strict 2PL ensures conflict serializability and avoids cascading aborts, but transactions can still enter cyclic wait states (e.g., T1 holds lock on A and waits for B, while T2 holds lock on B and waits for A). Deadlock prevention/detection mechanisms (like Wait-Die or Wound-Wait) are still required.',
        hint: 'Serializability is NOT the same as deadlock-freedom.'
      },
      {
        id: 'p5',
        front: 'What is the difference between Strict 2PL and Rigorous 2PL (Strong Strict 2PL)?',
        back: 'Strict 2PL holds only EXCLUSIVE (write) locks until transaction end, allowing shared read locks to be released earlier. Rigorous 2PL holds BOTH shared (read) and exclusive (write) locks until the transaction commits or aborts.',
        hint: 'Compare handling of read locks vs write locks.'
      }
    ]
  },
  {
    id: 'dbms-acid',
    title: 'ACID Paradigm & Write-Ahead Logs',
    domain: 'Database Systems',
    mastery: 88,
    status: 'mastered',
    questionsAttempted: 22,
    accuracy: '91%',
    examFrequency: 'Very High (10-15 Marks)',
    misconception: 'Occasional hesitation on Dirty Read vs Unrepeatable Read isolation levels.',
    prerequisites: ['Transaction Primitives (95%)'],
    lastPracticed: 'Yesterday',
    noteTarget: 'active-reading',
    noteTitle: 'DBMS Concurrency & ACID',
    cardsCount: 3,
    recommendedTutorPrompt: 'Test my knowledge on WAL Undo/Redo protocols during crash recovery.',
    practiceCards: [
      {
        id: 'p6',
        front: 'What does the Write-Ahead Logging (WAL) protocol strictly require before dirty database pages are flushed to disk?',
        back: 'The WAL protocol requires that the corresponding log records (especially Undo records) describing an update must be safely flushed to non-volatile disk BEFORE the dirty data page itself is written to disk.',
        hint: 'Logs must reach disk before data.'
      },
      {
        id: 'p7',
        front: 'What is the difference between a Dirty Read and an Unrepeatable Read anomaly?',
        back: 'Dirty Read (Read Uncommitted): A transaction reads uncommitted modifications made by another transaction that later aborts. Unrepeatable Read (Read Committed): A transaction re-reads the same row and discovers modified values because another concurrent transaction committed updates in between.',
        hint: 'Committed vs uncommitted data access.'
      },
      {
        id: 'p8',
        front: 'How does database recovery use the Undo log during an abort?',
        back: 'The recovery manager traverses the transaction log backwards and applies the "old values" (before-images) recorded in Undo records to revert the modified data items back to their pre-transaction states.',
        hint: 'Before-image replacement.'
      }
    ]
  },
  {
    id: 'dbms-serial',
    title: 'Conflict Serializability & Precedence Graphs',
    domain: 'Database Systems',
    mastery: 64,
    status: 'fragile',
    questionsAttempted: 18,
    accuracy: '66%',
    examFrequency: 'Medium (6-8 Marks)',
    misconception: 'Slow at building precedence graph cycle detection under timed test conditions.',
    prerequisites: ['Two-Phase Locking (38%)'],
    lastPracticed: '2 days ago',
    noteTarget: 'active-reading',
    noteTitle: 'DBMS Concurrency & ACID',
    cardsCount: 4,
    recommendedTutorPrompt: 'Give me a practice schedule and test if I can identify whether it is conflict serializable.',
    practiceCards: [
      {
        id: 'p9',
        front: 'Under what exact condition is a schedule declared conflict serializable?',
        back: 'A schedule is conflict serializable if and only if its precedence graph (serialization graph) is ACYCLIC (contains no directed cycles).',
        hint: 'Graph topology rule.'
      },
      {
        id: 'p10',
        front: 'Which pairs of concurrent operations conflict?',
        back: 'Two operations conflict if they: (1) belong to different transactions, (2) operate on the exact same data item, and (3) at least one of the operations is a WRITE.',
        hint: 'Read-Read never conflicts.'
      }
    ]
  },
  {
    id: 'ai-heuristics',
    title: 'A* Admissibility & Consistency',
    domain: 'Artificial Intelligence',
    mastery: 92,
    status: 'mastered',
    questionsAttempted: 26,
    accuracy: '96%',
    examFrequency: 'High (8-10 Marks)',
    misconception: 'Flawless recall of triangle inequality consistency proof.',
    prerequisites: ['State Space Formulations (90%)'],
    lastPracticed: 'Today',
    noteTarget: 'active-reading',
    noteTitle: 'AI Search & Heuristics',
    cardsCount: 3,
    recommendedTutorPrompt: 'Show me an edge case where an admissible heuristic fails consistency in graph search.',
    practiceCards: [
      {
        id: 'p11',
        front: 'Define mathematical consistency (monotonicity) for a heuristic function h(n).',
        back: 'For every node n and each successor n\' generated by action a: h(n) <= c(n, a, n\') + h(n\'). Additionally, h(goal) = 0.',
        hint: 'Triangle inequality.'
      }
    ]
  },
  {
    id: 'ai-dominance',
    title: 'Heuristic Dominance & Relaxation',
    domain: 'Artificial Intelligence',
    mastery: 44,
    status: 'gap',
    questionsAttempted: 12,
    accuracy: '45%',
    examFrequency: 'Medium (5-8 Marks)',
    misconception: 'Difficulty formulating relaxed problem bounds without overestimating the cost.',
    prerequisites: ['A* Admissibility (92%)'],
    lastPracticed: '5 days ago',
    noteTarget: 'active-reading',
    noteTitle: 'AI Search & Heuristics',
    cardsCount: 5,
    recommendedTutorPrompt: 'Walk me through designing an admissible heuristic via problem relaxation step by step.',
    practiceCards: [
      {
        id: 'p12',
        front: 'If heuristic h2 dominates h1, what does this guarantee for A* search efficiency?',
        back: 'If h2(n) >= h1(n) for all non-goal nodes n (and both are admissible), A* using h2 is guaranteed to expand fewer or equal nodes than A* using h1.',
        hint: 'Higher admissible estimate is closer to real cost.'
      },
      {
        id: 'p13',
        front: 'How is an admissible heuristic formally constructed using a "relaxed problem"?',
        back: 'A relaxed problem is created by removing one or more constraints from the original problem formulation. The cost of an optimal solution in the relaxed problem is guaranteed to never exceed the original cost, making it admissible.',
        hint: 'Removing constraints creates lower bounds.'
      }
    ]
  },
  {
    id: 'cog-annotation',
    title: '8 In-Book Annotation Techniques',
    domain: 'Cognitive Skills',
    mastery: 58,
    status: 'fragile',
    questionsAttempted: 16,
    accuracy: '62%',
    examFrequency: 'Essential Workflow',
    misconception: 'Highlighter fatigue: circling vocabulary too frequently instead of only at first definition.',
    prerequisites: ['Active Reading Dialogue (95%)'],
    lastPracticed: '3 days ago',
    noteTarget: 'active-reading',
    noteTitle: 'Active Reading Mastery',
    cardsCount: 4,
    recommendedTutorPrompt: 'Quiz me on the 8 in-book notation techniques and their common pitfalls.',
    practiceCards: [
      {
        id: 'p14',
        front: 'What is the strict rule for Chapter Stars (★) in active reading?',
        back: 'Strictly limited to ONE star per chapter, awarded exclusively to the single central breakthrough premise of that entire chapter.',
        hint: 'Avoid star inflation.'
      }
    ]
  },
  {
    id: 'cog-dialogue',
    title: 'Active Reading Paradigm',
    domain: 'Cognitive Skills',
    mastery: 95,
    status: 'mastered',
    questionsAttempted: 20,
    accuracy: '98%',
    examFrequency: 'Foundational Skill',
    misconception: 'Strong conceptual adoption of reading as adversarial dialogue with the author.',
    prerequisites: ['Cognitive Load Basics (92%)'],
    lastPracticed: 'Today',
    noteTarget: 'active-reading',
    noteTitle: 'Active Reading Mastery',
    cardsCount: 2,
    recommendedTutorPrompt: 'Ask me challenging Socratic questions on active reading versus passive consumption.',
    practiceCards: []
  },
  {
    id: 'os-paging',
    title: 'Virtual Memory & Page Replacement',
    domain: 'Operating Systems',
    mastery: 35,
    status: 'gap',
    questionsAttempted: 10,
    accuracy: '33%',
    examFrequency: 'High (10-14 Marks)',
    misconception: 'Struggling with Belady’s anomaly on FIFO queues and second-chance clock bit updates.',
    prerequisites: ['Address Translation MMU (70%)'],
    lastPracticed: '6 days ago',
    noteTarget: 'active-reading',
    noteTitle: 'Operating Systems Virtual Memory',
    cardsCount: 5,
    recommendedTutorPrompt: 'Explain Belady’s anomaly clearly and show why LRU never suffers from it.',
    practiceCards: [
      {
        id: 'p15',
        front: 'What is Belady’s Anomaly in operating system page replacement algorithms?',
        back: 'Belady’s Anomaly is the counter-intuitive phenomenon where allocating MORE physical page frames to a process actually increases the number of page faults. It can occur in FIFO, but never in stack-based algorithms like LRU or Optimal.',
        hint: 'More memory leads to more page faults.'
      },
      {
        id: 'p16',
        front: 'Why is Least Recently Used (LRU) immune to Belady’s Anomaly?',
        back: 'LRU belongs to the class of "Stack Algorithms". In a stack algorithm, the set of pages in an n-frame cache is always a strict subset of the pages in an (n+1)-frame cache at any given step.',
        hint: 'Inclusion property of stack algorithms.'
      }
    ]
  }
];

export const knowledgeService = {
  getTopics() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to read knowledge model from localStorage:', e);
    }
    return INITIAL_KNOWLEDGE_TOPICS;
  },

  saveTopics(topics) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
      window.dispatchEvent(new CustomEvent('studybuddy-knowledge-updated', { detail: topics }));
    } catch (e) {
      console.warn('Failed to save knowledge model to localStorage:', e);
    }
  },

  remediateTopic(topicId, boost = 48) {
    const topics = this.getTopics();
    const updated = topics.map((t) => {
      if (t.id === topicId) {
        const newMastery = Math.min(100, Math.max(10, t.mastery + boost));
        const newAttempts = t.questionsAttempted + 5;
        let newStatus = 'mastered';
        if (newMastery < 50) newStatus = 'gap';
        else if (newMastery < 80) newStatus = 'fragile';

        return {
          ...t,
          mastery: newMastery,
          status: newStatus,
          questionsAttempted: newAttempts,
          accuracy: `${Math.min(98, Math.round(newMastery * 0.95))}%`,
          lastPracticed: 'Just now',
          misconception: newStatus === 'mastered'
            ? 'Remediated: Solidified understanding through active recall practice!'
            : t.misconception,
        };
      }
      return t;
    });

    this.saveTopics(updated);
    return updated;
  },

  resetAll() {
    this.saveTopics(INITIAL_KNOWLEDGE_TOPICS);
    return INITIAL_KNOWLEDGE_TOPICS;
  }
};

export default knowledgeService;

