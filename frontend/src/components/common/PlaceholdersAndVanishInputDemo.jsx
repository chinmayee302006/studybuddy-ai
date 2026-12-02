import React from "react";
import { PlaceholdersAndVanishInput } from "../ui/placeholders-and-vanish-input";

export function PlaceholdersAndVanishInputDemo({ onSearch }) {
  const placeholders = [
    "What's the first rule of Fight Club?",
    "Who is Tyler Durden?",
    "Explain ACID properties in Database Management Systems",
    "Write a Javascript method to reverse a string",
    "How does two-phase locking prevent deadlock?",
    "Summarize key algorithms in Artificial Intelligence",
  ];

  const handleChange = (e) => {
    // console.log(e.target.value);
  };

  const onSubmit = (e, submittedValue) => {
    e.preventDefault();
    if (onSearch && submittedValue) {
      onSearch(submittedValue);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '32px 16px',
        width: '100%',
        textAlign: 'center',
      }}
    >
      <h2
        style={{
          marginBottom: '24px',
          fontSize: 'clamp(1.4rem, 3.2vw, 2.2rem)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1.25,
        }}
      >
        Ask <span className="gradient-text">StudyBuddy AI</span> Anything
      </h2>
      <p
        style={{
          fontSize: '14px',
          color: 'var(--text-secondary)',
          marginBottom: '20px',
          maxWidth: '520px',
        }}
      >
        Search your course syllabus, find grounded explanations, or ask conceptual questions. Watch your query dissolve into AI responses.
      </p>

      <PlaceholdersAndVanishInput
        placeholders={placeholders}
        onChange={handleChange}
        onSubmit={onSubmit}
      />
    </div>
  );
}

export default PlaceholdersAndVanishInputDemo;
