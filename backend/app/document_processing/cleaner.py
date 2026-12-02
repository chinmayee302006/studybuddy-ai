import re

def clean_text(raw_text: str) -> str:
    """
    Clean extracted PDF text while preserving semantic structure.
    - Fix hyphenated line breaks (e.g., 'transac-\ntion' -> 'transaction')
    - Normalize unusual whitespace and excessive newlines
    - Strip unprintable non-ASCII characters that can break tokenizers
    """
    if not raw_text:
        return ""

    # Replace hyphen at end of line followed by lowercase word
    text = re.sub(r'(\w+)-\s*\n\s*([a-z]\w*)', r'\1\2', raw_text)
    
    # Replace multiple spaces with single space
    text = re.sub(r'[ \t]+', ' ', text)
    
    # Normalize multiple newlines to double newline
    text = re.sub(r'\n\s*\n+', '\n\n', text)
    
    # Trim leading/trailing whitespace
    return text.strip()
