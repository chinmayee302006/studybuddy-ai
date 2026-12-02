import React from "react";
import { GooeyInput } from "../ui/gooey-input";

export function GooeyInputDemo({ onSearch }) {
  return (
    <div
      style={{
        display: 'flex',
        height: '160px',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 16px',
      }}
    >
      <GooeyInput
        placeholder="Search notes, concepts, topics..."
        onSubmit={(e, val) => {
          if (onSearch) onSearch(val);
        }}
        style={{ width: '100%', maxWidth: '360px' }}
      />
    </div>
  );
}

export default GooeyInputDemo;
